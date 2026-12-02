/**
 * Populează baza de date:
 *  - categoriile de bază (tipurile de documente de presă literară);
 *  - contul de administrator (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD).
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

const CATEGORIES: { name: string; slug: string; description: string }[] = [
  { name: "Editorial", slug: "editorial", description: "Opinia redacției despre viața literară." },
  { name: "Cronică", slug: "cronica", description: "Cronici literare ale cărților recent apărute." },
  { name: "Recenzie", slug: "recenzie", description: "Prezentări critice ale unor volume." },
  { name: "Eseu", slug: "eseu", description: "Reflecții libere despre literatură și cultură." },
  { name: "Note de lectură", slug: "note-de-lectura", description: "Însemnări scurte despre cărți citite." },
  {
    name: "Semnalări editoriale",
    slug: "semnalari-editoriale",
    description: "Semnalări ale aparițiilor editoriale recente.",
  },
  { name: "Proză scurtă", slug: "proza-scurta", description: "Povestiri și schițe." },
  { name: "Poezie", slug: "poezie", description: "Poeme și cicluri de poeme." },
  { name: "Interviu", slug: "interviu", description: "Dialoguri cu scriitori și oameni de cultură." },
  { name: "Evocare", slug: "evocare", description: "Portrete și amintiri despre scriitori." },
  {
    name: "Cronica evenimentelor",
    slug: "cronica-evenimentelor",
    description: "Cronica evenimentelor cultural-artistice: lansări, festivaluri, expoziții.",
  },
  { name: "Altele", slug: "altele", description: "Texte care nu se încadrează în celelalte categorii." },
];

async function main() {
  for (const [i, c] of CATEGORIES.entries()) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, position: i },
    });
  }
  console.log(`✔ ${CATEGORIES.length} categorii`);

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@scoala-de-literatura.ro").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("Setați SEED_ADMIN_PASSWORD în .env");
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrator",
      email: adminEmail,
      role: "ADMIN",
      passwordHash: await hashPassword(adminPassword),
    },
  });
  console.log(`✔ administrator: ${adminEmail}`);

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
