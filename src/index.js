import { connect, StringCodec } from "nats";

const sc = StringCodec();

async function startService() {
  // 1️⃣ Connect to NATS
  const nc = await connect({ servers: "localhost:4222" });
  console.log("✅ Anagram service listening on subject: anagram.check");

  // 2️⃣ Subscribe
  const sub = nc.subscribe("anagram.check");

  for await (const msg of sub) {
    try {
      // 3️⃣ Decode message
      const raw = sc.decode(msg.data);
      console.log("📩 Raw input:", raw);

      // 4️⃣ Parse JSON
      const data = JSON.parse(raw);

      const { word1, word2 } = data;

      if (
        typeof word1 !== "string" ||
        typeof word2 !== "string"
      ) {
        throw new Error("word1 and word2 must be strings");
      }

      // 5️⃣ Normalize words
      const normalize = (s) =>
        s.toLowerCase().replace(/[^a-z]/g, "").split("").sort().join("");

      const isAnagram = normalize(word1) === normalize(word2);

      // 6️⃣ Send response
      const response = {
        word1,
        word2,
        isAnagram
      };

      msg.respond(sc.encode(JSON.stringify(response)));
    } catch (err) {
      msg.respond(
        sc.encode(
          JSON.stringify({ error: err.message })
        )
      );
    }
  }
}

startService();
