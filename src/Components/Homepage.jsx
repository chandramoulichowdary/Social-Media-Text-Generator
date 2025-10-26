import React, { useState } from 'react' // import React and hooks
import './Homepage.css'
 
function Homepage(){
    const [formData, setFormData]=useState({
           rawText:"",
           platforms:[]
        })
         
  const[geminiresponse,setGeminiresponse]=useState("");
  // structured JSON response from the model (array of {platform, post})
  const [structuredResponse, setStructuredResponse] = useState(null);
        
            async function contactGemini() {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyAl4xjbs3BvvSKQ4-R3uO5_gfgg4W4Ce7Q';

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: `Please generate social media posts based on the following raw text:\n${formData.rawText}\n\nFor the following platforms: ${formData.platforms.join(", ") || "(none)"}.\n\nReturn the output as a VALID JSON array with one object per platform. Each object must have exactly two keys: "platform" and "post". Example output format (strict JSON): [{"platform":"LinkedIn","post":"..."},{"platform":"Instagram","post":"..."}]. Do NOT include any explanation or extra text outside the JSON. Tone guidance: LinkedIn -> professional, Instagram -> visual/enthusiastic, Twitter -> concise/engaging.` }
          ]
        }
      ]
    }),
  };

  try {
    // show simple loading feedback
    setGeminiresponse('Loading...')
    setStructuredResponse(null)
    const response = await fetch(url, options);
    const data = await response.json();
    console.log('raw model response:', data)
    // Gemini returns text in data.candidates[0].content.parts[0].text (string).
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? JSON.stringify(data);
    console.log('extracted text:', text)

    // Try to parse the returned text as JSON. If parsing fails, fall back to raw text.
    try {
      // first try direct parse
      let parsed
      try {
        parsed = JSON.parse(text)
      } catch (e) {
        // attempt to extract JSON array/object from surrounding text
        const arrStart = text.indexOf('[')
        const arrEnd = text.lastIndexOf(']')
        const objStart = text.indexOf('{')
        const objEnd = text.lastIndexOf('}')
        if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
          const sub = text.slice(arrStart, arrEnd + 1)
          parsed = JSON.parse(sub)
        } else if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
          const sub = text.slice(objStart, objEnd + 1)
          parsed = JSON.parse(sub)
        } else {
          throw e
        }
      }
      if (Array.isArray(parsed)) {
        setStructuredResponse(parsed);
        setGeminiresponse("");
      } else if (parsed && typeof parsed === 'object') {
        // If model returns an object keyed by platform, convert to array
        const arr = Object.keys(parsed).map(k => ({ platform: k, post: parsed[k] }));
        setStructuredResponse(arr);
        setGeminiresponse("");
      } else {
        setGeminiresponse(text);
        setStructuredResponse(null);
      }
    } catch (err) {
      console.error('JSON parse error:', err)
      // not JSON — keep raw text so user can inspect and show a hint
      setGeminiresponse(`Could not parse JSON. Raw output:\n${text}`);
      setStructuredResponse(null);
    }
  } catch (error) {
    console.error('Fetch error:', error);
    setGeminiresponse(`Request failed: ${error.message || error}`)
  }
}

  // reset handler: clear inputs and outputs
  const resetForm = () => {
    setFormData({ rawText: "", platforms: [] });
    setGeminiresponse("");
    setStructuredResponse(null);
  }

        
    return (
        
        <div className="homepage">
        <div className="hero">
          <h1>Social Post Generator</h1>
          <p className="subtitle">Turn raw text into platform-ready social posts quickly.</p>
        </div>
        <div className="inner">
        <form className="homepage-form">
            <h3> Enter rawtext</h3>
      <textarea name= 'rawText'  id='rawText' rows={10} cols={100} onChange={
                e=>{setFormData({
                    ...formData ,
                    rawText:e.target.value
                    })
                    }
                    } value={formData.rawText} ></textarea>
            <br/>
            <h3> Select the platforms </h3>
            <div className="platforms">
      <input type="checkbox" name='Linkdin' id='Linkdin' value={'Linkdin'} checked={formData.platforms.includes('Linkdin')} onChange={(e)=>{
                 if(e.target.checked){
                    setFormData({
                        ...formData,
                        platforms:[...formData.platforms,e.target.value]} )
                    }else if(e.target.checked===false){
                        setFormData({
                           ...formData,
                           platforms:formData.platforms.filter((platform)=>platform!==e.target.value)
                        })
                    }
                
           }}/>
            <span>Linkdin</span>
            
      <input type="checkbox" name='Instagram' id='Instagram' value={'Instagram'} checked={formData.platforms.includes('Instagram')} onChange={(e)=>{
                 if(e.target.checked){
                    setFormData({
                        ...formData,
                        platforms:[...formData.platforms,e.target.value]} )
                    }else if(e.target.checked===false){
                        setFormData({
                           ...formData,
                           platforms:formData.platforms.filter((platform)=>platform!==e.target.value)
                        })
                    }
                
           }}/>
            <span>Instagram</span>
            
      <input type="checkbox" name='Twitter' id='Twitter' value={'Twitter'} checked={formData.platforms.includes('Twitter')} onChange={(e)=>{
                 if(e.target.checked){
                    setFormData({
                        ...formData,
                        platforms:[...formData.platforms,e.target.value]} )
                    }else if(e.target.checked===false){
                        setFormData({
                           ...formData,
                           platforms:formData.platforms.filter((platform)=>platform!==e.target.value)
                        })
                    }
                
           }}/>
            <span>Twitter</span>
            </div>
           
             <button type='button' onClick={contactGemini}>Generate</button>
             <button type='button' className="reset-button" onClick={resetForm}>Reset</button>
        </form>
        {geminiresponse.length>0 &&
        <p className="response">{geminiresponse}</p>
         }
        {structuredResponse && (
          <div className="generated-container">
            <h3>Generated posts</h3>
            {structuredResponse.map((item, idx) => (
              <div key={idx} className="generated-post">
                <strong>{item.platform}</strong>
                <p>{item.post}</p>
              </div>
            ))}
          </div>
        )}
        </div>

        </div>

    )
}
export default Homepage;