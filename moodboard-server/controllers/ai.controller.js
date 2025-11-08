const axios = require('axios');
const FormData = require('form-data'); // We still need this package

const ENGINE_ID = 'stable-diffusion-xl-1024-v1-0';
const API_URL = `https://api.stability.ai/v1/generation/${ENGINE_ID}/text-to-image`;

exports.generateImage = async (req, res) => {
  console.log('\n[DEBUG] AI: Received request to generate image.');
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ msg: 'Prompt is required' });
    }
    
    console.log(`[DEBUG] AI: Sending prompt to Stability AI: "${prompt}"`);

    // 1. Get image from Stability AI
    const response = await axios.post(
      API_URL,
      {
        text_prompts: [{ text: prompt }],
        cfg_scale: 7,
        height: 1024,
        width: 1024,
        steps: 30,
        samples: 1,
      },
      {
        headers: { // This is the fix from last time
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${process.env.STABILITY_API_KEY}`
        }
      }
    );
    
    console.log('[DEBUG] AI: Received successful response from Stability AI.');
    const image = response.data.artifacts[0]; // This is the base64 string

    // 2. Upload the base64 image to ImgBB
    console.log('[DEBUG] AI: Uploading to ImgBB...');
    
    const form = new FormData();
    form.append('key', process.env.IMGBB_API_KEY); // Add our new API key
    form.append('image', image.base64); // Send the base64 string

    const uploadResponse = await axios.post(
      'https://api.imgbb.com/1/upload', // ImgBB API URL
      form,
      {
        headers: {
          ...form.getHeaders()
        }
      }
    );

    // 3. Get the URL from ImgBB's response
    const imageUrl = uploadResponse.data.data.url; 
    console.log('[DEBUG] AI: ImgBB upload successful. Sending URL:', imageUrl);

    // 4. Send back the URL
    res.status(200).json({ 
      url: imageUrl
    });

  } catch (err) {
    console.error('\n[DEBUG] AI: !!!!! CATCH BLOCK ERROR !!!!!');
    if (err.response) {
      console.error('[DEBUG] AI Error (from API):', err.response.data);
      return res.status(err.response.status).json(err.response.data);
    } else {
      console.error('[DEBUG] AI Error (General):', err.message);
    }
    res.status(500).send('Server Error');
  }
};