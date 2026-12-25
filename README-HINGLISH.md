# GitHub Free Render Pack — CaseFile India | Dev

Bhai, is pack se hamare 3D clips GitHub ke free computer (Actions runner) par
render honge. Kaam kai hisso (chunks) me bant kar ek saath chalega, isliye
video jaldi banega. Sab kuch phone se hoga, laptop ki zaroorat nahi.

## ⚠️ Pehle ye samajh lo (zaroori)

- Repo **Public** rakhna hai, kyunki GitHub Actions public repo par **free**
  (standard runner, bina minute limit ke fair-use me) milta hai.
- **Public matlab code sabko dikhega.** Isliye repo me kabhi mat daalna:
  password, token, API key, personal photo/file, channel ka private data.
  Sirf 3D scene ka code aur ye pack jayega — wo dikhne se koi dikkat nahi.
- Ek workflow run zyada se zyada **6 ghante** chal sakta hai (GitHub ki limit),
  lekin hamare clips minuteon me ban jayenge.
- Ek saath parallel jobs ki bhi limit hoti hai (free account par lagbhag 20),
  hum 6-12 chunks use karenge, wo theek hai.
- Render hua MP4 **Artifact** me milega aur **14 din** tak download ho sakega.
  Uske baad GitHub use delete kar dega, isliye time par download kar lena.

## Step 1 — Repo banao (ek baar)

1. Phone browser me github.com kholo, apne account `casefileindiadev` se login karo.
2. Upar right corner me **+** dabao → **New repository**.
3. Repository name rakho: `casefile-render`
4. **Public** select karo (Private mat karna, warna free minutes khatam ho jayenge).
5. **Create repository** dabao.

## Step 2 — Pack ki files upload karo (ek baar)

1. Jo zip file mili hai (`github-render-pack.zip`), use phone me download karke
   unzip karo (Files app me zip par tap → Extract).
2. Repo page par **Add file → Upload files** dabao.
3. Unzip hue folder ke **andar ki saari files/folder** select karke upload karo.
   Dhyaan do: `.github` naam ka folder bhi jana chahiye — yahi render wala
   button banata hai. Agar phone se `.github` folder upload na ho, to repo me
   **Add file → Create new file** dabakar naam me
   `.github/workflows/render.yml` likho aur us file ka poora text copy-paste
   karke commit kar do.
4. Neeche **Commit changes** dabao.

Upload hone wali cheezein: `package.json`, `render.mjs`, `lib/lib3d.js`,
`scenes/test-globe/scene.html`, `.github/workflows/render.yml`, ye README.

## Step 3 — Pehla test render chalao

1. Repo page par upar **Actions** tab dabao.
2. Left side me **Render 3D Clip** select karo.
3. Right side **Run workflow** button dabao.
4. Settings aise hi rehne do (scene: `test-globe`, fps: 24, duration: 8,
   chunks: 6) aur green **Run workflow** dabao.
5. Kuch second me ek run shuru hoga. Us par tap karke dekho — 6 chunk jobs
   ek saath chalenge, phir last me **merge** job MP4 banayega.
6. Saare jobs par green tick aa jaye to run page ke neeche **Artifacts**
   section me `test-globe-mp4` milega. Use download karo, unzip karo,
   andar `test-globe.mp4` hai — wahi hamara clip hai! 🎉

## Step 4 — Naya scene render karna ho to

1. Muse tumhe naya scene folder dega (jaise `scenes/sim-box/scene.html`).
2. Repo me **Add file → Upload files** se wo folder upload kar do.
3. Actions → Render 3D Clip → Run workflow me scene ka naam badal do,
   duration/fps set karo, chala do.
4. Bada clip ho to chunks badha do (jaise 12), chhota ho to 4-6 kaafi hain.

## Agar kuch atke to

- **Run workflow button nahi dikh raha:** `.github/workflows/render.yml`
  file sahi jagah upload nahi hui. Step 2 wala note dobara dekho.
- **Koi job red (fail) ho gaya:** us job par tap karke error ki screenshot
  Muse ko bhej do, wo fix karke dega.
- **Artifact download nahi ho raha:** 14 din se purana run hoga, naya run
  chala do.

## Ye kaam kaise karta hai (short me)

Har chunk job ek alag free computer par scene ke kuch frames banata hai
(headless Chrome + Three.js, bilkul jaise Muse yahan banata hai). Saare
frames jud kar merge job me ffmpeg se ek MP4 ban jata hai — 720x1280,
vertical, upload-ready size me.
