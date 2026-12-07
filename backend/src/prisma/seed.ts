import "dotenv/config";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { db } from "./db";

async function main() {
  await db.orm.public.Attendance.where({}).deleteAll();
  await db.orm.public.Registration.where({}).deleteAll();
  await db.orm.public.Participant.where({}).deleteAll();
  await db.orm.public.Event.where({}).deleteAll();
  await db.orm.public.User.where({}).deleteAll();

  const hash = await bcrypt.hash("password123", 10);

  const superAdmin = await db.orm.public.User.create({
    id: uuidv4(),
    name: "Alex Carter",
    email: "alex@qrattend.com",
    password: hash,
    role: "SUPER_ADMIN",
  });

  const admin = await db.orm.public.User.create({
    id: uuidv4(),
    name: "Jamie Reyes",
    email: "jamie@qrattend.com",
    password: hash,
    role: "ADMIN",
  });

  const staff = await db.orm.public.User.create({
    id: uuidv4(),
    name: "Morgan Blake",
    email: "morgan@qrattend.com",
    password: hash,
    role: "STAFF",
  });

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const event1 = await db.orm.public.Event.create({
    id: uuidv4(),
    title: "React Summit 2025",
    description:
      "A full-day conference covering the latest in React ecosystem, performance, and architecture.",
    location: "Tech Hub Auditorium, Floor 3",
    date: tomorrow,
    startTime: "09:00",
    endTime: "17:00",
    capacity: 200,
    createdById : superAdmin.id,
  });

  const event2 = await db.orm.public.Event.create({
    id: uuidv4(),
    title: "Product Design Workshop",
    description:
      "Hands-on workshop on design systems, Figma workflows, and UX research methods.",
    location: "Innovation Lab, Room 204",
    date: nextWeek,
    startTime: "10:00",
    endTime: "15:00",
    capacity: 40,
    createdById: admin.id,
  });

  const event3 = await db.orm.public.Event.create({
    id: uuidv4(),
    title: "Backend Engineering Meetup",
    description:
      "Monthly meetup covering databases, distributed systems, and API design.",
    location: "Community Center, Main Hall",
    date: yesterday,
    startTime: "18:00",
    endTime: "21:00",
    capacity: 80,
    createdById: superAdmin.id,
  });

  const participantsData = [
    {
      name: "Sam Torres",
      email: "sam.torres@example.com",
      phone: "+1-555-0101",
      organization: "Buildify Inc.",
    },
    {
      name: "Nina Patel",
      email: "nina.patel@example.com",
      phone: "+1-555-0102",
      organization: "DesignLab Co.",
    },
    {
      name: "Chris Huang",
      email: "chris.huang@example.com",
      phone: "+1-555-0103",
      organization: "Stackware Ltd.",
    },
    {
      name: "Lena Fischer",
      email: "lena.fischer@example.com",
      phone: "+1-555-0104",
      organization: "Freelance",
    },
    {
      name: "Omar Shaikh",
      email: "omar.shaikh@example.com",
      phone: "+1-555-0105",
      organization: "DevForce",
    },
    {
      name: "Priya Nair",
      email: "priya.nair@example.com",
      phone: "+1-555-0106",
      organization: "CloudBridge",
    },
    {
      name: "Jake Moreau",
      email: "jake.moreau@example.com",
      phone: "+1-555-0107",
      organization: "Nexus Systems",
    },
    {
      name: "Aisha Okonkwo",
      email: "aisha.okonkwo@example.com",
      phone: "+1-555-0108",
      organization: "GrowthStack",
    },
    {
      name: "Daniel Voss",
      email: "daniel.voss@example.com",
      phone: "+1-555-0109",
      organization: "Buildify Inc.",
    },
    {
      name: "Clara Mendez",
      email: "clara.mendez@example.com",
      phone: "+1-555-0110",
      organization: "Artboard Studio",
    },
  ];

  const participants = await Promise.all(
    participantsData.map((p) =>
      db.orm.public.Participant.create({ id: uuidv4(), ...p }),
    ),
  );

  const event1Regs = await Promise.all(
    participants.slice(0, 7).map((p) =>
      db.orm.public.Registration.create({
        id: uuidv4(),
        eventId: event1.id,
        participantId: p.id,
        registeredById: admin.id,
        token: uuidv4(),
      }),
    ),
  );

  const event2Regs = await Promise.all(
    participants.slice(2, 6).map((p) =>
      db.orm.public.Registration.create({
        id: uuidv4(),
        eventId: event2.id,
        participantId: p.id,
        registeredById: admin.id,
        token: uuidv4(),
      }),
    ),
  );

  const event3Regs = await Promise.all(
    participants.slice(4, 10).map((p) =>
      db.orm.public.Registration.create({
        id: uuidv4(),
        eventId: event3.id,
        participantId: p.id,
        registeredById: admin.id,
        token: uuidv4(),
      }),
    ),
  );

  await Promise.all(
    event3Regs.slice(0, 4).map((reg) =>
      db.orm.public.Attendance.create({
        id: uuidv4(),
        registrationId: reg.id,
        scannedById: staff.id,
        method: "SCAN",
        scannedAt: new Date(yesterday.getTime() + 18 * 60 * 60 * 1000),
      }),
    ),
  );

  await db.orm.public.Attendance.create({
    id: uuidv4(),
    registrationId: event3Regs[4].id,
    scannedById: admin.id,
    method: "MANUAL",
    scannedAt: new Date(yesterday.getTime() + 19 * 60 * 60 * 1000),
  });

  console.log("Seed complete.");
  console.log("  SUPER_ADMIN → alex@qrattend.com   / password123");
  console.log("  ADMIN       → jamie@qrattend.com  / password123");
  console.log("  STAFF       → morgan@qrattend.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.close());
