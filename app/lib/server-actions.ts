"use server"
import { BubblesAppointment, BubblesInquiry, CreateHazelRewardData, HazelReward, LogItem } from "@/types";
import { prisma } from "./db";

//CREATE CARRY ITEM

export async function createCarryItem({
  name,
  item,
  imageURL,
}: {
  name: string;
  item: string;
  imageURL?: string;
}) {
  try {
    console.log("SWARTING ", name, item, imageURL)
    

   
    


    // Create the CarryItem in Prisma
    const newCarryItem = await prisma.carryItem.create({
      data: {
        name,
        item,
        imageURL, // save the uploaded image URL
      },
    });

    // Revalidate the page
    revalidatePath("/carry-list");

    return newCarryItem;
  } catch (error) {
    console.error("Error creating CarryItem:", error);
    throw new Error("Failed to create CarryItem");
  }
}

import { revalidatePath } from "next/cache";

// GET ONE CARRY ITEM
export async function GetCarryItem(carryItemId: string) {
  if (!carryItemId) {
    throw new Error("carryItemId is required")
  }

  const carryItem = await prisma.carryItem.findUnique({
    where: {
      id: carryItemId,
    },
  })

  if (!carryItem) {
    throw new Error("CarryItem not found")
  }

  return carryItem
}

//GET CARRY ITEMS
export async function GetCarryItems() {

    try {
        const items = await prisma.carryItem.findMany({
          orderBy: {
            createdAt: 'desc', // Optional: sort newest first
          },
        });
        return items;
      } catch (error) {
        console.error('Error retrieving CarryItems:', error);
    
        // Optionally, rethrow a custom error if you're using error boundaries or want better control
        throw new Error('Failed to retrieve carry items from the database.');
      } finally {
        await prisma.$disconnect();
      }
}

// FETCH HAZELTUBE LIST

export async function getHazelTube() {
  try {
    const queues = await prisma.hazelTube.findMany({
      where: {
        id: { in: [1, 2] },
      },
    });

    const byId = Object.fromEntries(
      queues.map(q => [q.id, q])
    );

    return {
      video: byId[1] ?? null,
      audio: byId[2] ?? null,
    };
  } catch (error) {
    console.error("Error fetching video queues:", error);
    throw error;
  }
}

// FETCH ALL HAZELSEARCH
export async function fetchHazelSearch() {
  try {
    const searches = await prisma.hazelSearch.findMany({
      orderBy: {
        createdAt: "desc", // optional, remove if you don't have this field
      },
    });
    
    console.log("SERACING THESERDH", searches)
    return {
      success: true,
      data: searches,
    };
  } catch (error) {
    console.error("Error fetching HazelSearch records:", error);

    return {
      success: false,
      data: [],
      error: "Failed to fetch HazelSearch records.",
    };
  }
}

 
// LOG HAZELSEARCH
export async function logHazelSearch(query: string) {

  console.log("SHESERCH", query)
  try {
    if (!query || query.trim().length === 0) {
      throw new Error("Query is required")
    }

    const search = await prisma.hazelSearch.create({
      data: {
        query: query.trim(),
      },
    })

    return search
  } catch (error) {
    console.error("Failed to log Hazel search:", error)

    // Optional: rethrow if you want upstream handling
    throw new Error("Unable to log search")
  }
}



//ADD VIDEO TO HAZELTUBE LIST

export async function addToHazelTube(videoId: string, isAudio: boolean) {
  if (!videoId) throw new Error("videoId is required");

  try {
    // Fetch current array
    const queue = await prisma.hazelTube.findUnique({
      where: {
        id: isAudio ? 2 : 1,
      },
    });
    

    if (!queue) {
      throw new Error("Video queue not found");
    }

    // Prevent duplicates
    if (queue.videoIds.includes(videoId)) {
      return queue; // already in the array
    }

    // Append new ID
    const updatedQueue = await prisma.hazelTube.update({
      where: {
        id: isAudio ? 2 : 1,
      },
      data: {
        videoIds: [...queue.videoIds, videoId],
      },
    });
    

    return updatedQueue;
  } catch (error) {
    console.error("Failed to add video to queue:", error);
    throw error;
  }
}

// REMOVE AN ITEM FROM HAZELTUBE LIST

export async function removeFromHazelTube(videoId: string, isAudio: boolean) {
  if (!videoId) throw new Error("videoId is required");

  try {
    // Fetch current queue
    const queue = await prisma.hazelTube.findUnique({
      where: {
        id: isAudio ? 2 : 1,
      },
    });

    if (!queue) {
      throw new Error("Video queue not found");
    }

    // Remove the ID from the array
    const updatedVideoIds = queue.videoIds.filter((id) => id !== videoId);

    // Update the row
    const updatedQueue = await prisma.hazelTube.update({
      where: {
        id: isAudio ? 2 : 1,
      },
      data: {
        videoIds: updatedVideoIds,
      },
    });

    return updatedQueue;
  } catch (error) {
    console.error("Failed to remove video from queue:", error);
    throw error;
  }
}

// DOWNLOAD ONE VIDEO
export interface DownloadApiResponse {
  message: string;
  url: string;
  bitrate: string;
  resolution: string;
}

export async function downloadHazelTube(url: string, isAudio: boolean): Promise<string> {
  const endpoint = isAudio ? "https://nogogglevids.kitty-cottage.com/audio" : "https://nogogglevids.kitty-cottage.com/hazeltube";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url
      }),
    });

    if (!response.ok) {
      // HTTP-level error
      return `HTTP error: ${response.status} ${response.statusText}`;
    }

    const data: DownloadApiResponse = await response.json();
    console.log("API MESSAGE!", data.message)
    return data.message;
  } catch (error) {
    // Network or unexpected error
    return (error instanceof Error) ? error.message : String(error);
  }
}

// Download my videos

export async function downloadMyVid(url: string, resolution: string): Promise<string> {
  try {
    const response = await fetch("https://nogogglevids.kitty-cottage.com/download", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url,
        resolution
      }),
    });

    if (!response.ok) {
      // HTTP-level error
      return `HTTP error: ${response.status} ${response.statusText}`;
    }

    const data: DownloadApiResponse = await response.json();
    console.log("API MESSAGE!", data.message)
    return data.message;
  } catch (error) {
    // Network or unexpected error
    return (error instanceof Error) ? error.message : String(error);
  }
}

// RAMYNET LOCATIONS FETCH
export async function GetRamyNetLocations() {

  const items = await prisma.ramyNetLocations.findMany({
    orderBy: {
      createdAt: 'desc', // Optional: sort newest first
    },
  });

  return items
}

// DELETE RAMYNET LOCATION
export async function DeleteRamyNetLocation(id: number) {
  const item = await prisma.ramyNetLocations.delete({
    where: {
      id,
    },
  });

  return item;
}



// BARKING BUBBLES STUFF

// Get Inquiries

export async function GetBubblesInquiries(): Promise<BubblesInquiry[]> {
  const items = await prisma.bubblesInquiry.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return items;
}

export async function GetBubblesAppointments(): Promise<BubblesAppointment[]> {
  const items = await prisma.appointment.findMany({
    include: {
      slot: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return items;
}

export async function SetAvailabilitySlot(startsAt: Date) {
  const newItem = await prisma.availabilitySlot.create({
    data: {
      startsAt,
    },
  });

  return newItem;
}

// HAZELPOINTS STUFF

// Get points
export async function GetPoints(): Promise<number> {
  try {
    const id = 1;
    const points = await prisma.hazelPoint.findUnique({
      where: { id },
    });
    return points?.points ?? 0;
  } catch (error) {
    console.error("Failed to fetch points:", error);
    throw new Error("Unable to retrieve points.");
  }
}

// Get rewards
export async function GetHazelRewards(): Promise<HazelReward[]> {
  try {
    const rewards = await prisma.hazelRewards.findMany();
    return rewards;
  } catch (error) {
    console.error("Failed to fetch rewards:", error);
    throw new Error("Unable to retrieve rewards.");
  }
}

// Create Reward
// Create Reward
export async function CreateHazelReward(item: CreateHazelRewardData) {
  try {
    console.log("creating rewaqrad", item)
    const newReward = await prisma.hazelRewards.create({
      data: item,
    });
    return newReward;
  } catch (error) {
    console.error("Failed to create reward:", error);
    throw new Error("Unable to create reward.");
  }
}

// Fetch Hazel Points Change History
export async function getHazelPointsChangeLogs(): Promise<LogItem[]> {
  try {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const changes = await prisma.hazelPointsChange.findMany({
      where: {
        createdAt: {
          gte: twoWeeksAgo,
        },
      },
    });

    return changes.map((change) => ({
      timestamp: change.createdAt,
      message: `Hazel ${change.isAddition ? 'gained' : 'lost'} ${change.amount} points for ${change.reason}`,
    }));
  } catch (error) {
    console.error('Failed to fetch Hazel points change logs:', error);
    throw new Error('Unable to retrieve points change logs.');
  }
}

// Purchase Hazel Reward
export async function purchaseHazelReward(id: number) {
  try {
    return await prisma.$transaction(async (prisma) => {
      const reward = await prisma.hazelRewards.findUnique({
        where: { id },
      });

      if (!reward) {
        throw new Error('Reward not found');
      }

      const points = await prisma.hazelPoint.findUnique({
        where: { id: 1 },
      });

      if (!points || points.points < reward.cost) {
        throw new Error('Insufficient points');
      }

      await prisma.hazelPoint.update({
        where: { id: 1 },
        data: { points: { decrement: reward.cost } },
      });

      const request = await prisma.purchaseRequst.create({
        data: {
          hazelRewardsId: id,
          approved: false,
        },
      });

      return request;
    });
  } catch (error) {
    console.error('Failed to purchase reward:', error);
    throw new Error('Unable to complete purchase');
  }
}

// Fetch all purchase requests
export async function getPurchaseRequests() {
  try {
    const requests = await prisma.purchaseRequst.findMany({
      include: {
        item: true,
      },
    });
    return requests;
  } catch (error) {
    console.error('Failed to fetch purchase requests:', error);
    throw new Error('Unable to fetch purchase requests');
  }
}

// Approve purchase request
export async function approvePurchaseRequest(id: number) {
  try {
    const request = await prisma.purchaseRequst.update({
      where: { id },
      data: { approved: true },
    });
    return request;
  } catch (error) {
    console.error('Failed to approve purchase request:', error);
    throw new Error('Unable to approve purchase request');
  }
}

export interface BusinessInquiry {
  id: number
  businessName: string
  contactName: string
  phone: string
  email: string
  message: string
  createdAt: Date
}

export async function getBusinessInquiries(): Promise<BusinessInquiry[]> {
  try {
    const inquiries = await prisma.businessInquiry.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    })
    return inquiries
  } catch (error) {
    console.error('Failed to fetch business inquiries:', error)
    throw new Error('Failed to fetch business inquiries.')
  }
}