import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUdtomvk_S5O7s3CVxjB5rILJaG9-VkK8",
  authDomain: "pg-verif.firebaseapp.com",
  projectId: "pg-verif",
  storageBucket: "pg-verif.firebasestorage.app",
  messagingSenderId: "671826929638",
  appId: "1:671826929638:web:b989d5ffdcad3bed385827"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function runMigration() {
  try {
    const pgsRef = collection(db, 'pgs');
    const querySnapshot = await getDocs(pgsRef);
    
    let scanned = 0;
    let updated = 0;
    let skipped = 0;
    let failed = 0;
    
    const updatePromises = [];
    const docInfo = [];

    querySnapshot.forEach((document) => {
      scanned++;
      const data = document.data();
      
      if (data.verified === undefined) {
        const isVerifiedStatus = data.status === 'verified';
        const docRef = doc(db, 'pgs', document.id);
        
        // Track the promise and the document metadata
        updatePromises.push(updateDoc(docRef, { verified: isVerifiedStatus }));
        docInfo.push({ id: document.id, name: data.name });
      } else {
        skipped++;
      }
    });

    // Execute updates in parallel and track results
    const results = await Promise.allSettled(updatePromises);
    
    results.forEach((result, index) => {
      const info = docInfo[index];
      if (result.status === 'fulfilled') {
        updated++;
      } else {
        failed++;
        console.error(`Failed to update PG [ID: ${info.id}, Name: ${info.name}]:`, result.reason);
      }
    });

    console.log(`\n--- Migration Summary ---`);
    console.log(`Documents scanned: ${scanned}`);
    console.log(`Documents updated: ${updated}`);
    console.log(`Documents skipped: ${skipped}`);
    console.log(`Failed updates: ${failed}`);
    
    process.exit(failed > 0 ? 1 : 0);
  } catch (error) {
    console.error("Migration execution failed:", error);
    process.exit(1);
  }
}

runMigration();
