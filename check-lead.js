// This is a sample for a Vercel Serverless Function
// File: /api/check-lead.js

export default async function handler(request, response) {
    // --- CONFIGURATION ---
    const GHL_API_KEY = process.env.GHL_API_KEY; // Your GHL API Key, stored as an environment variable for security.
    const SOLD_TAG = "Sold"; // The exact name of the tag you use to mark a lead as sold.
    // --- END CONFIGURATION ---

    const { leadId } = request.query;

    if (!leadId) {
        return response.status(400).json({ error: "leadId is required" });
    }

    const options = {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${GHL_API_KEY}`,
            'Content-Type': 'application/json',
            'Version': '2021-07-28'
        }
    };

    try {
        const apiResponse = await fetch(`https://services.leadconnectorhq.com/contacts/${leadId}`, options );
        
        if (!apiResponse.ok) {
            // If the contact isn\'t found or another API error occurs, assume not sold.
            console.error(`GHL API Error: ${apiResponse.statusText}`);
            return response.status(200).json({ isSold: false });
        }

        const contactData = await apiResponse.json();
        const tags = contactData.contact.tags || [];
        
        const isSold = tags.includes(SOLD_TAG);

        return response.status(200).json({ isSold: isSold });

    } catch (error) {
        console.error("Internal server error:", error);
        // On internal error, default to not sold to avoid blocking a legitimate sale.
        return response.status(500).json({ isSold: false });
    }
}
