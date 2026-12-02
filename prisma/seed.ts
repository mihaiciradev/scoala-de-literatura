/**
 * Creează contul de administrator (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD).
 * Categoriile de bază NU sunt create aici, ci de migrarea `default_categories`.
 *
 * Cu `--demo` (npm run db:seed:demo) adaugă și conturi + texte de test — doar pentru local!
 */
import "dotenv/config";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@scoala-de-literatura.ro").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    // Pe Vercel, seed-ul rulează la fiecare deploy; fără variabile, doar îl sărim.
    if (process.env.VERCEL) {
      console.log("ℹ SEED_ADMIN_PASSWORD nu este setat — contul de administrator nu a fost creat.");
      return;
    }
    throw new Error("Setați SEED_ADMIN_PASSWORD în .env");
  }
  const existing = await db.user.findUnique({ where: { email: adminEmail }, select: { id: true } });
  if (existing) {
    // Nu suprascriem parola: administratorul o poate schimba din „Contul meu”.
    console.log(`✔ administratorul există deja: ${adminEmail}`);
  } else {
    await db.user.create({
      data: {
        name: "Administrator",
        email: adminEmail,
        role: "ADMIN",
        passwordHash: await hashPassword(adminPassword),
      },
    });
    console.log(`✔ administrator creat: ${adminEmail}`);
  }

  if (process.argv.includes("--demo")) await seedDemo();
}

async function seedDemo() {
  const pw = await hashPassword("parola123");
  const mk = (name: string, email: string, role: "WRITER" | "CORRECTOR" | "TYPESETTER") =>
    db.user.upsert({ where: { email }, update: {}, create: { name, email, role, passwordHash: pw } });

  const writer = await mk("Ana Popescu", "scriitor@test.ro", "WRITER");
  await mk("Ion Corectorul", "corector@test.ro", "CORRECTOR");
  const typesetter = await mk("Maria Tehnoredactor", "tehnoredactor@test.ro", "TYPESETTER");
  console.log("✔ conturi demo (parola: parola123)");

  if ((await db.document.count()) > 0) return;

  const cat = async (slug: string) => (await db.category.findUniqueOrThrow({ where: { slug } })).id;

  await db.document.create({
    data: {
      title: "Despre tăcerea dintre cuvinte",
      slug: "despre-tacerea-dintre-cuvinte",
      excerpt: "Un eseu despre ce rămâne nespus într-un poem și de ce tocmai acolo se ascunde literatura.",
      status: "PUBLISHED",
      categoryId: await cat("eseu"),
      authorId: writer.id,
      typesetterId: typesetter.id,
      publishedAt: new Date(),
      submittedAt: new Date(),
      content: [
        { type: "paragraph", text: "Orice text bun are o margine. Dincolo de ea începe tăcerea, iar tăcerea, paradoxal, este partea cea mai vie a scrisului." },
        { type: "title", text: "Ce nu se spune" },
        { type: "paragraph", text: "Cititorul atent învață să asculte pauzele. În ele, autorul își lasă urmele cele mai personale: ezitări, renunțări, alegeri." },
        { type: "subtitle", text: "O lecție de la clasici" },
        { type: "paragraph", text: "Marii poeți au știut întotdeauna că un vers se măsoară și prin ceea ce taie, nu doar prin ceea ce adaugă." },
      ],
      events: { create: [{ userId: writer.id, action: "created", toStatus: "DRAFT" }, { userId: typesetter.id, action: "publish", fromStatus: "IN_LAYOUT", toStatus: "PUBLISHED" }] },
    },
  });

  await db.document.create({
    data: {
      title: "Toamnă la Iași",
      slug: "toamna-la-iasi",
      status: "PUBLISHED",
      categoryId: await cat("poezie"),
      authorId: writer.id,
      typesetterId: typesetter.id,
      publishedAt: new Date(),
      submittedAt: new Date(),
      content: [
        { type: "paragraph", text: "Frunzele cad peste Copou\nca niște scrisori nedeschise,\niar teiul bătrân le citește\ncu ochii închiși." },
        { type: "paragraph", text: "Eu trec pe alee încet,\nsă nu tulbur\nliniștea lor de hârtie." },
      ],
      events: { create: [{ userId: writer.id, action: "created", toStatus: "DRAFT" }] },
    },
  });

  await db.document.create({
    data: {
      title: "Un roman despre memorie",
      status: "IN_REVIEW",
      categoryId: await cat("recenzie"),
      authorId: writer.id,
      submittedAt: new Date(),
      content: [
        { type: "paragraph", text: "Romanul propune o călătorie prin amintirile unei familii din Bucovina. Textul are nevoie de o corectură atentă." },
      ],
      events: {
        create: [
          { userId: writer.id, action: "created", toStatus: "DRAFT" },
          { userId: writer.id, action: "submit", fromStatus: "DRAFT", toStatus: "IN_REVIEW" },
        ],
      },
    },
  });
  console.log("✔ documente demo");
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
