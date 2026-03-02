const chat = document.getElementById("chat");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// تحميل المحادثات المحفوظة
let history = JSON.parse(localStorage.getItem("chatHistory")) || [];
history.forEach(m => addMsg(m.text, m.type));

// اسم المستخدم (Guest افتراضي)
let currentUser = localStorage.getItem("currentUser") || "Guest";

// إضافة رسالة
function addMsg(text, type){
  const d = document.createElement("div");
  d.className = "message " + type;
  d.innerText = text;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
  // قراءة الرد بصوت
  if(type === "bot") speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

// حفظ المحادثات
function saveMsg(text, type){
  history.push({text,type});
  localStorage.setItem("chatHistory",JSON.stringify(history));
}

// الذكاء الاصطناعي + بحث + يوتيوب
async function smartSearch(q){
  try{
    // DuckDuckGo API
    const res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`);
    const data = await res.json();
    if(data.AbstractText) return data.AbstractText;
    if(data.RelatedTopics?.length) return data.RelatedTopics.slice(0,3).map(x=>x.Text).join(" | ");
    
    // ردود يوتيوب
    if(q.toLowerCase().includes("يوتيوب")){
      return "🌐 ممكن تفتح فيديوهات على YouTube لموضوعك";
    }

    return "❌ ملقتش إجابة مباشرة";
  }catch{
    return "⚠️ مشكلة في الاتصال بالإنترنت";
  }
}

// إرسال سؤال
sendBtn.onclick = async () => {
  const q = userInput.value.trim();
  if(!q) return;

  const uMsg = `🧑‍💻 ${currentUser}: ${q}`;
  addMsg(uMsg, "user");
  saveMsg(uMsg, "user");

  addMsg("🤖 Smart AI: بيفكر...", "bot");
  userInput.value = "";

  const ans = await smartSearch(q);
  chat.lastChild.remove();

  addMsg("🤖 Smart AI: " + ans, "bot");
  saveMsg("🤖 Smart AI: " + ans, "bot");
};