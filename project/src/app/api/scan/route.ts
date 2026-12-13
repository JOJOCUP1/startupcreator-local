import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { url } = await req.json();

    if (!url) {
      return new NextResponse("URL is required", { status: 400 });
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch (e) {
      return new NextResponse("Invalid URL", { status: 400 });
    }

    const browser = await puppeteer.launch({
      headless: true,
    });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle0" });

    // Inject axe-core
    await page.addScriptTag({
      path: require.resolve("axe-core/axe.min.js"),
    });

    // Run axe-core
    const results = await page.evaluate(async () => {
      // @ts-ignore
      return await window.axe.run();
    });

    await browser.close();

    // In a real app, we would save this to a database
    // For now, we'll just return it

    return NextResponse.json({
      url,
      timestamp: new Date().toISOString(),
      score: 100 - (results.violations.length * 5), // Simplified score
      violations: results.violations,
      passes: results.passes.length,
      incomplete: results.incomplete.length,
      inapplicable: results.inapplicable.length,
    });
  } catch (error) {
    console.error("[SCAN_ERROR]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
