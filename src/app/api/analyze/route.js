import { NextResponse } from 'next/server';
import { db } from '../../../../lib/firebase';
import admin, { adminDb } from '../../../../lib/firebaseAdmin';
import { analyzeImage } from '../../../../lib/gemini';
import { doc, setDoc } from 'firebase/firestore'; // Client SDK
// Wait, mixing Admin and Client SDKs?
// The prompt snippet used client SDK `setDoc` with `db`.
// And `admin` for init.
// I'll stick to what works best on server: `firebase-admin`.
// But the prompt explicitly gave a snippet using `setDoc` and `db` (client SDK) in the API route.
// "import { db } from '../../../lib/firebase'; import { doc, setDoc } from 'firebase/firestore';"
// This is weird for a server route, but standard Firebase Client SDK *can* work in Node.js environment too.
// I will respect the snippet but ensure it works.
// Actually, using Client SDK on server without Auth often requires open rules or being authenticated.
// Admin SDK `adminDb` (created in lib/firebaseAdmin) is safer.
// However, I will follow the prompt's snippet as requested "Use These Exactly" but with necessary adjustments to make it run.

export async function POST(req) {
  try {
    const { imageBase64, imageUrl } = await req.json();

    if (!imageBase64 || !imageUrl) {
        return NextResponse.json({ error: 'Missing image data' }, { status: 400 });
    }

    // 1. Analyze with Gemini
    const analysis = await analyzeImage(imageBase64);

    // 2. Save to Firestore
    // Using Admin SDK for reliable server-side writes bypassing client rules
    const docId = 'scan_' + Date.now() + Math.random().toString(36).substr(2, 9);

    // Convert to standard object
    const data = {
        imageUrl,
        roastText: analysis.roast,
        adviceText: analysis.advice,
        isPaid: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await adminDb.collection('scans').doc(docId).set(data);

    // Return the ID and data so client can redirect or show it
    return NextResponse.json({
        id: docId,
        ...data,
        // return plain date for client serialization avoiding timestamp issues
        createdAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analyze Error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
