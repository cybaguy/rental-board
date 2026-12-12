import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { CATEGORIES } from "@/lib/constants";
import { LOCATIONS } from "@/lib/locations";
import { isDemoUser } from "@/lib/demo";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // DEMO ISOLATION: Only Lister can create
    if (isDemoUser(session.user.email)) {
      if (session.user.email !== "demo-lister@demo.local") {
        return NextResponse.json(
          { error: "Only Demo Lister can create assets" },
          { status: 403 }
        );
      }
      
      const demoAssetCount = await prisma.asset.count({
        where: { ownerId: (session.user as any).id },
      });
      if (demoAssetCount >= 5) {
        return NextResponse.json(
          { error: "Demo limit reached: maximum 5 assets allowed" },
          { status: 400 }
        );
      }
    }

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const dailyRate = parseInt(formData.get("dailyRate") as string);
    const neighborhood = formData.get("neighborhood") as string;
    const countryCode = formData.get("country") as string;
    const images = formData.getAll("images") as File[];

    if (!name || !category || !description || !dailyRate || !neighborhood || !countryCode || images.length === 0) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (images.length > 3) {
      return NextResponse.json({ error: "Maximum 3 images allowed" }, { status: 400 });
    }

    if (!CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const country = LOCATIONS.find((c) => c.code === countryCode);
    if (!country) {
      return NextResponse.json({ error: "Invalid country code" }, { status: 400 });
    }

    const parts = neighborhood.split(",").map((p) => p.trim());
    if (parts.length !== 2) {
      return NextResponse.json({ error: "Invalid location format" }, { status: 400 });
    }

    const [cityPart, statePart] = parts;
    const state = country.states.find((s) => s.name === statePart);
    if (!state) {
      return NextResponse.json({ error: `State "${statePart}" not found in ${country.name}` }, { status: 400 });
    }

    if (!state.cities.includes(cityPart)) {
      return NextResponse.json({ error: `City "${cityPart}" not found in ${statePart}, ${country.name}` }, { status: 400 });
    }

    const imageUrls: string[] = [];

    for (const image of images) {
      if (!image.name || image.name.trim() === "" || image.size === 0) {
        console.error("Skipping invalid file");
        continue;
      }

      const uniqueFilename = `${Date.now()}-${image.name.replace(/\s/g, "-")}`;
      const blob = await put(`assets/${uniqueFilename}`, image, {
        access: "public",
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });

      imageUrls.push(blob.url);
    }

    if (imageUrls.length === 0) {
      return NextResponse.json({ error: "No valid images were processed" }, { status: 400 });
    }

    const asset = await prisma.asset.create({
      data: {
        ownerId: (session.user as any).id,
        name,
        category,
        description,
        dailyRate,
        imageUrls,
        neighborhood,
      },
    });

    return NextResponse.json({ message: "Asset created", asset }, { status: 201 });
  } catch (error) {
    console.error("Asset creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}