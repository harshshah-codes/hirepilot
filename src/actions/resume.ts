"use server";

import { prisma } from "@/lib/prisma";
import { extractTextFromPDF } from "@/lib/services/pdf";
import { getDemoUserId } from "@/lib/demo-user";

export async function uploadResume(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const userId = await getDemoUserId();
  const buffer = Buffer.from(await file.arrayBuffer());
  const content = await extractTextFromPDF(buffer);

  const resume = await prisma.resume.create({
    data: {
      userId,
      filename: file.name,
      content,
    },
  });

  return resume;
}

export async function getResumes() {
  const userId = await getDemoUserId();
  return prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getResumeById(id: string) {
  return prisma.resume.findUnique({ where: { id } });
}
