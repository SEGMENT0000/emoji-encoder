export type CompressionLevel = 'standard' | 'high' | 'maximum';

// Generate a diverse and subtle emoji palette using 4096+ emojis
// Avoid common/obvious emojis, focusing on abstract, geometric, and uncommon symbols
const generateEmojiPalette = (): string[] => {
  const emojis: string[] = [];

  // Prioritize abstract, geometric, and less common emoji ranges
  const ranges = [
    [0x1F300, 0x1F320], // Weather and celestial
    [0x1F330, 0x1F37F], // Food and plants (selective)
    [0x1F380, 0x1F3CF], // Activities and objects
    [0x1F3D0, 0x1F3FF], // Buildings and places
    [0x1F400, 0x1F43F], // Animals
    [0x1F440, 0x1F4FF], // Objects and symbols
    [0x1F500, 0x1F5FF], // Arrows, UI elements, geometric
    [0x1F680, 0x1F6FF], // Transport and map symbols
    [0x1F700, 0x1F77F], // Alchemical symbols
    [0x1F780, 0x1F7FF], // Geometric shapes extended
    [0x1F800, 0x1F8FF], // Supplemental arrows
    [0x1F900, 0x1F9FF], // Supplemental symbols and pictographs
    [0x1FA00, 0x1FA6F], // Chess and game symbols
    [0x1FA70, 0x1FAFF], // Extended pictographs
    [0x2600, 0x26FF],   // Miscellaneous symbols
    [0x2700, 0x27BF],   // Dingbats
    [0x2B00, 0x2BFF],   // Miscellaneous symbols and arrows
    [0x1F0A0, 0x1F0FF], // Playing cards
    [0x1F100, 0x1F1FF], // Enclosed alphanumeric supplement
  ];

  // Skip emojis that are too common or obvious
  const skipRanges = [
    [0x1F600, 0x1F64F], // Common emoticons (skip these)
  ];

  const isInSkipRange = (codePoint: number): boolean => {
    return skipRanges.some(([start, end]) => codePoint >= start && codePoint <= end);
  };

  for (const [start, end] of ranges) {
    for (let i = start; i <= end && emojis.length < 4096; i++) {
      if (isInSkipRange(i)) continue;

      try {
        const emoji = String.fromCodePoint(i);
        if (emoji && emoji.length > 0) {
          emojis.push(emoji);
        }
      } catch (e) {
        continue;
      }
    }
  }

  // Add more abstract Unicode symbols
  const additionalRanges = [
    [0x25A0, 0x25FF], // Geometric shapes
    [0x2B1A, 0x2B1C], // Squares
    [0x1F7E0, 0x1F7EB], // Colored geometric shapes
  ];

  for (const [start, end] of additionalRanges) {
    for (let i = start; i <= end && emojis.length < 4096; i++) {
      try {
        const emoji = String.fromCodePoint(i);
        if (emoji && emoji.length > 0) {
          emojis.push(emoji);
        }
      } catch (e) {
        continue;
      }
    }
  }

  return emojis;
};

const EMOJI_PALETTE = generateEmojiPalette();

// Helper function to convert bytes to bit string
const bytesToBits = (bytes: Uint8Array): string => {
  let bits = '';
  for (let i = 0; i < bytes.length; i++) {
    bits += bytes[i].toString(2).padStart(8, '0');
  }
  return bits;
};

// Helper function to convert bit string to bytes
const bitsToBytes = (bits: string): Uint8Array => {
  const bytes = new Uint8Array(Math.ceil(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    const chunk = bits.slice(i * 8, (i + 1) * 8).padEnd(8, '0');
    bytes[i] = parseInt(chunk, 2);
  }
  return bytes;
};

/**
 * Encodes text into a compressed binary-emoji sequence using UTF-8 byte encoding
 * Compression levels:
 * - standard: 12 bits per emoji (4096 emojis) - best compatibility
 * - high: 11 bits per emoji (2048 emojis) - balanced
 * - maximum: 10 bits per emoji (1024 emojis) - maximum compression
 */
export const encode = (text: string, compressionLevel: CompressionLevel = 'maximum'): string => {
  const bitsPerEmoji = compressionLevel === 'maximum' ? 10 : compressionLevel === 'high' ? 11 : 12;
  const maxEmojis = Math.pow(2, bitsPerEmoji);
  const palette = EMOJI_PALETTE.slice(0, maxEmojis);

  // Convert text to UTF-8 bytes
  const encoder = new TextEncoder();
  const utf8Bytes = encoder.encode(text);
  
  // Validate input length (24-bit header can handle up to ~16MB)
  if (utf8Bytes.length > 16777215) {
    throw new Error('Input text is too large (max ~16MB)');
  }
  
  // Store the original byte length using 24 bits (can handle up to 16,777,215 bytes)
  const lengthBits = utf8Bytes.length.toString(2).padStart(24, '0');
  
  // Convert bytes to bit string
  const dataBits = bytesToBits(utf8Bytes);
  
  // Combine length header with data
  const allBits = lengthBits + dataBits;

  // Convert bit string to emoji sequence
  let emojiSequence = '';
  for (let i = 0; i < allBits.length; i += bitsPerEmoji) {
    const chunk = allBits.slice(i, i + bitsPerEmoji).padEnd(bitsPerEmoji, '0');
    const index = parseInt(chunk, 2);
    emojiSequence += palette[index % palette.length];
  }

  return emojiSequence;
};

/**
 * Decodes an emoji sequence back to original text using UTF-8 byte decoding
 */
export const decode = (emojiSequence: string, compressionLevel: CompressionLevel = 'maximum'): string => {
  const bitsPerEmoji = compressionLevel === 'maximum' ? 10 : compressionLevel === 'high' ? 11 : 12;
  const maxEmojis = Math.pow(2, bitsPerEmoji);
  const palette = EMOJI_PALETTE.slice(0, maxEmojis);

  // Convert emoji sequence back to bit string
  let allBits = '';
  const emojiArray = Array.from(emojiSequence);

  for (const emoji of emojiArray) {
    const index = palette.indexOf(emoji);
    if (index === -1) {
      throw new Error('Invalid emoji in sequence');
    }
    allBits += index.toString(2).padStart(bitsPerEmoji, '0');
  }

  // Extract the length header (first 24 bits)
  const lengthBits = allBits.slice(0, 24);
  const byteLength = parseInt(lengthBits, 2);
  
  // Extract the data bits
  const dataBits = allBits.slice(24, 24 + (byteLength * 8));
  
  // Convert bit string back to bytes
  const utf8Bytes = bitsToBytes(dataBits);
  
  // Convert UTF-8 bytes back to text
  const decoder = new TextDecoder();
  const text = decoder.decode(utf8Bytes.slice(0, byteLength));

  return text;
};
