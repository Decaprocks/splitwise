# 💰 Splitwise Clone (Mobile-First Web App)

A modern, high-performance, mobile-first duplicate of **Splitwise** built for trips, shared flats, dinners, and group events. Features real-time expense splitting (Equal, Exact, %, Shares), an automated **Debt Simplification Graph Algorithm**, Google Authentication with Gmail, persistent Cloud Database (Firebase Firestore), visual spending analytics, and 1-click **Vercel** deployment.

---

## ✨ Key Features

- 🏖️ **Groups for Every Occasion**: Trips, Housemates/Flat, Couples, and Parties with custom emojis and covers.
- 🧮 **Smart Splitting Engine**:
  - **= Equally**: Split evenly among selected members with instant remainder balancing.
  - **₹ Exact Amounts**: Specify custom currency amounts for each individual.
  - **% Percentages**: Share by percentage allocation with automatic 100% sum validation.
  - **⚖️ Shares / Ratios**: Ratio-based splitting (e.g., 2 shares vs 1 share).
- ⚡ **Debt Simplification Algorithm ("Simplify Debts")**:
  - Reduces complex $N \times N$ pairwise debts into minimal direct transactions using greedy bipartite matching.
  - Toggle between Simplified Debts vs Raw Pairwise Debts with 1 click.
- 🤝 **1-Click Settle Up**: Record payments via **UPI (Google Pay, PhonePe, Paytm)**, Cash, Bank Transfer, or PayPal with celebration confetti.
- 🔐 **Google Authentication (Gmail)**:
  - Sign in with `@gmail.com` via Firebase Auth.
  - Multi-user demo switcher to test group splitting from both payer and receiver perspectives instantly.
- 📊 **Spending Analytics**: Interactive category breakdown, top upfront spenders, and group distribution.
- 📱 **Mobile-First PWA Experience**: Bottom navigation bar, floating action button, smooth bottom sheets, and installable on iOS / Android home screens.
- 📥 **Export to CSV**: Download complete group expense reports with 1 click.
- 🌐 **Multi-Currency Support**: ₹ INR, $ USD, € EUR, £ GBP, AED, CAD, AUD, SGD, ¥ JPY, ฿ THB.

---

## 🚀 100% Free-Tier Stack

| Service | Technology | Free Tier Limits |
|---|---|---|
| **Frontend & Backend** | Next.js 14/15 + Tailwind CSS + TypeScript | Unlimited on Vercel Hobby |
| **Authentication** | Google OAuth via Firebase Auth | Unlimited Google Sign-ins |
| **Database** | Google Cloud Firestore / LocalSync | 50,000 reads/day, 20,000 writes/day |
| **Hosting** | Vercel | 100% Free Edge & CDN Hosting |

---

## 🛠️ Quick Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/splitwise.git
cd splitwise

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> [!NOTE]
> The app works **100% out of the box** in demo mode with sample trips and multi-user testing.

---

## 🌐 Deploy Publicly to Vercel (1-Click)

### Step 1: Push Code to your GitHub
1. Create a new repository on [GitHub](https://github.com/new) named `splitwise`.
2. Push your local code to GitHub:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/splitwise.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy on Vercel
1. Go to [Vercel](https://vercel.com/) and click **"Add New Project"**.
2. Select your `splitwise` GitHub repository.
3. Click **"Deploy"** (Vercel will automatically build the Next.js app in ~45 seconds).
4. Your public URL will be live at `https://splitwise-yourname.vercel.app`! 🎉

---

## 🔑 (Optional) Connect Live Google Auth & Cloud Firestore

To enable live Google Sign-In and Cloud database synchronization:
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a free project.
2. Under **Build > Authentication**, enable the **Google** sign-in provider.
3. Under **Build > Firestore Database**, click **Create Database** in test mode.
4. Go to **Project Settings > General > Your apps** and add a Web App to copy your config keys.
5. Create a `.env.local` file (and add these in Vercel Project Settings > Environment Variables):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

---

## 📱 Mobile App Installation (PWA)

1. Open your hosted Vercel URL on Safari (iOS) or Chrome (Android).
2. Tap the **Share** or **Menu** button.
3. Select **"Add to Home Screen"**.
4. The Splitwise app is now installed on your phone like a native mobile app!
