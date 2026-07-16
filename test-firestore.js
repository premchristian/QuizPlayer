import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCh1x_9h4OYu6ZltoTXVgOXjN0fWQ0MSfY",
  authDomain: "quiz-player-700ae.firebaseapp.com",
  projectId: "quiz-player-700ae",
  storageBucket: "quiz-player-700ae.firebasestorage.app",
  messagingSenderId: "953466723237",
  appId: "1:953466723237:web:ecb4ab46328fab5ab1664c",
  measurementId: "G-05Y121QHT2"
};

console.log("==========================================");
console.log("Testing Firebase connection for project:", firebaseConfig.projectId);
console.log("==========================================\n");

async function runTest() {
  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    console.log("🔄 Step 1: Initialized Firebase Client successfully.");
    console.log("🔄 Step 2: Attempting to write test score to 'leaderboard' collection...");

    const testDoc = {
      name: "Firebase System Connection Test",
      quizId: "connection_test",
      quizTitle: "Test Connection",
      score: 100,
      percentage: 100,
      completedAt: new Date()
    };

    const docRef = await addDoc(collection(db, "leaderboard"), testDoc);
    console.log(`✅ Success: Wrote test document with ID: ${docRef.id}`);

    console.log("🔄 Step 3: Attempting to read back connection test records...");
    const q = query(collection(db, "leaderboard"), where("quizId", "==", "connection_test"));
    const querySnapshot = await getDocs(q);
    
    let found = false;
    querySnapshot.forEach((doc) => {
      if (doc.id === docRef.id) {
        found = true;
        console.log(`✅ Success: Read back document containing: ${JSON.stringify(doc.data().name)}`);
      }
    });

    if (!found) {
      throw new Error("Could not find the written test document in retrieved queries.");
    }

    console.log("🔄 Step 4: Cleaning up (deleting) connection test document...");
    await deleteDoc(doc(db, "leaderboard", docRef.id));
    console.log("✅ Success: Cleaned up test database document.");
    
    console.log("\n🎉 Firebase Firestore connection is fully CONNECTED and FUNCTIONAL! 🎉");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Firebase connection test FAILED!");
    console.error("Details:", error);
    process.exit(1);
  }
}

runTest();
