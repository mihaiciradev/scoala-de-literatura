-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "subprofileId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "activeSubprofileId" TEXT;

-- CreateTable
CREATE TABLE "Subprofile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subprofile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Subprofile_userId_idx" ON "Subprofile"("userId");

-- CreateIndex
CREATE INDEX "Document_subprofileId_idx" ON "Document"("subprofileId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_activeSubprofileId_fkey" FOREIGN KEY ("activeSubprofileId") REFERENCES "Subprofile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subprofile" ADD CONSTRAINT "Subprofile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_subprofileId_fkey" FOREIGN KEY ("subprofileId") REFERENCES "Subprofile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
