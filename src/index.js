import { connect, StringCodec } from "nats";

const sc = StringCodec();

// helper function to normalize words
function normalize(word) {
  return word
    .toLowerCase()
    .replace(/[^a-z]/g, "") // remove spaces & special characters
    .split("")
    .sort()
    .join("");
}

async function startAnagramService() {
  // connect to NATS server
  const nc = await connect({ servers: "localhost:4222" });
  console.log("✅ Anagram service listening on subject: anagram.check");

  // subscribe to subject
  const subscription = nc.subscribe("anagram.check");

  for await (const msg of subscription) {
    try {
      // decode incoming message
      const input = sc.decode(msg.data);
      console.log("📩 Received:", input);

      const { word1, word2 } = JSON.parse(input);

      // basic validation
      if (!word1 || !word2) {
        throw new Error("Both word1 and word2 are required");
      }

      if (typeof word1 !== "string" || typeof word2 !== "string") {
        throw new Error("Inputs must be strings");
      }

      // anagram check
      const isAnagram = normalize(word1) === normalize(word2);

      // send response
      const response = {
        word1,
        word2,
        isAnagram
      };

      msg.respond(sc.encode(JSON.stringify(response)));
    } catch (error) {
      // error response
      msg.respond(
        sc.encode(
          JSON.stringify({
            error: error.message
          })
        )
      );
    }
  }
}

// start the service
startAnagramService();
