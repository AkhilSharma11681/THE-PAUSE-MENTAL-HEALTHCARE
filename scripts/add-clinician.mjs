#!/usr/bin/env node
import { PrismaClient } from "@prisma/client";

const VALID_TYPES = [
  "COUNSELOR",
  "PSYCHOLOGIST",
  "CHILD_PSYCHOLOGIST",
  "PSYCHIATRIST",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseArgs(args) {
  let email = null;
  let name = null;
  let type = null;
  let isForce = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--force") {
      isForce = true;
    } else if (arg === "--email" && i + 1 < args.length) {
      email = args[++i];
    } else if (arg === "--name" && i + 1 < args.length) {
      name = args[++i];
    } else if (arg === "--type" && i + 1 < args.length) {
      type = args[++i];
    }
  }

  return { email, name, type, isForce };
}

async function main() {
  const { email, name, type, isForce } = parseArgs(process.argv.slice(2));

  if (process.env.NODE_ENV === "production" && !isForce) {
    console.error(
      "Error: Refusing to add clinician in production without --force flag."
    );
    process.exit(1);
  }

  if (!email || !name || !type) {
    console.error(
      'Usage: node scripts/add-clinician.mjs --email <email> --name "<name>" --type COUNSELOR|PSYCHOLOGIST|CHILD_PSYCHOLOGIST|PSYCHIATRIST [--force]'
    );
    process.exit(1);
  }

  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();
  const upperType = type.trim().toUpperCase();

  if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 255) {
    console.error("Error: Invalid email address format.");
    process.exit(1);
  }

  if (!trimmedName || trimmedName.length > 200) {
    console.error("Error: Name must be between 1 and 200 characters.");
    process.exit(1);
  }

  if (!VALID_TYPES.includes(upperType)) {
    console.error(
      `Error: Invalid type "${type}". Allowed types: ${VALID_TYPES.join(", ")}`
    );
    process.exit(1);
  }

  if (!process.env.DATABASE_URL) {
    console.error("Error: DATABASE_URL environment variable is not set.");
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: trimmedEmail },
      include: {
        patientProfile: true,
        clinicianProfile: true,
      },
    });

    if (existingUser) {
      if (existingUser.clinicianProfile) {
        console.error("Error: User already has an existing clinician profile.");
        process.exit(1);
      }

      if (existingUser.role !== "PATIENT") {
        console.error(
          `Error: User exists with role "${existingUser.role}". Cannot convert to CLINICIAN.`
        );
        process.exit(1);
      }

      if (existingUser.patientProfile) {
        console.error(
          "Error: User has an existing patient profile. Cannot convert to CLINICIAN."
        );
        process.exit(1);
      }

      const appointmentCount = await prisma.appointment.count({
        where: { patientProfile: { userId: existingUser.id } },
      });

      if (appointmentCount > 0) {
        console.error(
          "Error: User has existing appointments. Cannot convert to CLINICIAN."
        );
        process.exit(1);
      }

      const profile = await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: existingUser.id },
          data: {
            role: "CLINICIAN",
            name: trimmedName,
          },
        });

        return await tx.clinicianProfile.create({
          data: {
            userId: existingUser.id,
            type: upperType,
            verificationStatus: "PENDING",
            acceptsNewPatients: false,
            sessionPricePaise: 0,
          },
        });
      });

      console.log(
        `Successfully updated existing user to CLINICIAN and created clinician profile (ID: ${profile.id}, Type: ${upperType}).`
      );
    } else {
      const profile = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email: trimmedEmail,
            name: trimmedName,
            role: "CLINICIAN",
          },
        });

        return await tx.clinicianProfile.create({
          data: {
            userId: newUser.id,
            type: upperType,
            verificationStatus: "PENDING",
            acceptsNewPatients: false,
            sessionPricePaise: 0,
          },
        });
      });

      console.log(
        `Successfully created new CLINICIAN user and clinician profile (ID: ${profile.id}, Type: ${upperType}).`
      );
    }
  } catch (err) {
    console.error("Error creating clinician record:", err.message || err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
