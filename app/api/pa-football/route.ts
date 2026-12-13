import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/app/lib/db";

// ============================================================
// CORS CONFIGURATION
// ============================================================

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// ============================================================
// OPTIONS - CORS PREFLIGHT
// ============================================================

export async function OPTIONS() {
return new Response(null, {
status: 204,
headers: corsHeaders,
});
}

// GET /pa-football
// Returns the currently selected game, if one exists.

export async function GET() {
  try {
    const selection = await prisma.paFootball.findUnique({
      where: {
        id: "broncos-dad-gift",
      },
    });

    if (!selection) {
      return NextResponse.json({
        game: null,
      });
    }

    return NextResponse.json({
      game: selection.game,
      selectedAt: selection.selectedAt,
    });

  } catch (error) {
    console.error("Error retrieving football selection:", error);

    return NextResponse.json(
      { error: "Failed to retrieve selection" },
      { status: 500 }
    );
  }
}


// POST /pa-football
// Saves the selected game.
// Only one selection is allowed.

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Basic validation
    if (
      !body.eventId ||
      !body.season ||
      !body.date ||
      !body.awayTeam ||
      !body.homeTeam
    ) {
      return NextResponse.json(
        { error: "Invalid game metadata" },
        { status: 400 }
      );
    }

    // Validate the date
    if (Number.isNaN(Date.parse(body.date))) {
      return NextResponse.json(
        { error: "Invalid game date" },
        { status: 400 }
      );
    }

    // Attempt to create the single selection record.
    // The fixed ID guarantees only one record can exist.

    const selection = await prisma.paFootball.create({
      data: {
        id: "broncos-dad-gift",
        game: body,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Game successfully selected!",
      game: selection.game,
      selectedAt: selection.selectedAt,
    });

  } catch (error: unknown) {
  console.error("Error saving football selection:", error);

  // Check for Prisma unique constraint violation
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "A game has already been selected.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json(
    { error: "Failed to save game selection" },
    { status: 500 }
  );
}
}