#  Emoji Encoder

A **React web application** that transforms text into compact **binary-encoded emoji sequences**, offering various levels of compression and accurate statistics. USE FULL FOR IDK.

---

## 🚀 Features

- 🔡 **Text to Emoji Encoding**  
  Compresses input text using UTF-8 byte encoding and maps the result into emoji sequences using bit-packing.

- ♻️ **Emoji to Text Decoding**  
  Reverse transformation of emoji sequences back to original text.

- ⚙️ **Compression Levels**
  - **Standard**: 12-bit (4096 emojis)
  - **High**: 11-bit (2048 emojis)
  - **Maximum**: 10-bit (1024 emojis)

- 📊 **Compression Stats Display**
  - Original UTF-8 byte size
  - Compressed emoji size
  - Compression ratio
  - Bits per emoji

- 📋 **Clipboard Support**  
  Easily copy encoded or decoded output.
