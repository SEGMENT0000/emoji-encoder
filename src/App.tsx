import { useState } from "react";
import { Copy, Check, RotateCcw, ArrowRight, Gauge } from "lucide-react";
import { encode, decode, CompressionLevel } from "./utils/encoder";

function App() {
  const [inputText, setInputText] = useState("");
  const [encodedOutput, setEncodedOutput] = useState("");
  const [decodedInput, setDecodedInput] = useState("");
  const [decodedOutput, setDecodedOutput] = useState("");
  const [copiedEncode, setCopiedEncode] = useState(false);
  const [copiedDecode, setCopiedDecode] = useState(false);
  const [compressionLevel, setCompressionLevel] =
    useState<CompressionLevel>("maximum");
  const [compressionStats, setCompressionStats] = useState<{
    original: number;
    compressed: number;
    ratio: string;
    bitsPerEmoji: number;
  } | null>(null);

  const handleEncode = () => {
    if (inputText.trim()) {
      const encoded = encode(inputText, compressionLevel);
      setEncodedOutput(encoded);

      const bitsPerEmoji = compressionLevel === "maximum" ? 10 : compressionLevel === "high" ? 11 : 12;
      const encoder = new TextEncoder();
      const utf8Bytes = encoder.encode(inputText);
      const originalSize = utf8Bytes.length;
      const emojiCount = Array.from(encoded).length;
      const compressedBits = emojiCount * bitsPerEmoji;
      const compressedBytes = Math.ceil(compressedBits / 8);
      const ratio = originalSize > 0 ? ((1 - compressedBytes / originalSize) * 100).toFixed(1) : "0.0";
      
      setCompressionStats({
        original: originalSize,
        compressed: compressedBytes,
        ratio: ratio,
        bitsPerEmoji: bitsPerEmoji,
      });
    }
  };

  const handleDecode = () => {
    if (decodedInput.trim()) {
      try {
        const decoded = decode(decodedInput, compressionLevel);
        setDecodedOutput(decoded);
      } catch (error) {
        setDecodedOutput("Invalid emoji sequence");
      }
    }
  };

  const copyToClipboard = async (text: string, type: "encode" | "decode") => {
    await navigator.clipboard.writeText(text);
    if (type === "encode") {
      setCopiedEncode(true);
      setTimeout(() => setCopiedEncode(false), 2000);
    } else {
      setCopiedDecode(true);
      setTimeout(() => setCopiedDecode(false), 2000);
    }
  };

  const resetEncode = () => {
    setInputText("");
    setEncodedOutput("");
    setCompressionStats(null);
  };

  const resetDecode = () => {
    setDecodedInput("");
    setDecodedOutput("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,119,198,0.1),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(74,86,226,0.08),transparent_50%)]"></div>

      <div className="relative z-10 container mx-auto px-4 py-4 max-w-6xl">
        {/* Header */}
        <header className="text-center mb-3">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-light tracking-tight mb-2">
            Emoji{" "}
            <span className="font-serif italic text-slate-300">Encoder</span>
          </h1>
          <p className="text-slate-400 text-[11px] md:text-xs tracking-wide max-w-2xl mx-auto px-4">
            Transform text into encoded emoji . A
           communication tool for secret peoples.   (currently under beta testing.)
          </p>
        </header>

        {/* Compression Level Selector */}
        <div className="max-w-2xl mx-auto mb-3">
          <div className="glass-panel p-3 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-slate-400" />
                <label className="text-xs text-slate-400 tracking-wide">
                  COMPRESSION MODE
                </label>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                {compressionLevel === "maximum"
                  ? "10-BIT | 1024 EMOJIS"
                  : compressionLevel === "high"
                    ? "11-BIT | 2048 EMOJIS"
                    : "12-BIT | 4096 EMOJIS"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setCompressionLevel("standard")}
                className={`py-2 px-3 rounded-lg text-xs font-light tracking-wide transition-all duration-300 ${
                  compressionLevel === "standard"
                    ? "bg-slate-700 text-white border border-slate-600"
                    : "bg-slate-900/50 text-slate-400 border border-slate-800 hover:bg-slate-800/50"
                }`}
              >
                Standard
              </button>
              <button
                onClick={() => setCompressionLevel("high")}
                className={`py-2 px-3 rounded-lg text-xs font-light tracking-wide transition-all duration-300 ${
                  compressionLevel === "high"
                    ? "bg-slate-700 text-white border border-slate-600"
                    : "bg-slate-900/50 text-slate-400 border border-slate-800 hover:bg-slate-800/50"
                }`}
              >
                High
              </button>
              <button
                onClick={() => setCompressionLevel("maximum")}
                className={`py-2 px-3 rounded-lg text-xs font-light tracking-wide transition-all duration-300 ${
                  compressionLevel === "maximum"
                    ? "bg-slate-700 text-white border border-slate-600"
                    : "bg-slate-900/50 text-slate-400 border border-slate-800 hover:bg-slate-800/50"
                }`}
              >
                Maximum
              </button>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-2 gap-3 mb-3">
          {/* Encode Panel */}
          <div className="glass-panel p-3 md:p-4 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base md:text-lg font-light tracking-wide">
                Encode
              </h2>
              <button
                onClick={resetEncode}
                className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-slate-400 mb-1 block tracking-wide">
                  INPUT TEXT
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter your message..."
                  className="w-full h-20 md:h-24 bg-slate-900/50 border border-slate-700/50 rounded-lg px-3 py-2 text-xs md:text-sm focus:outline-none focus:border-slate-500 transition-all duration-300 resize-none placeholder:text-slate-600"
                />
              </div>

              <button
                onClick={handleEncode}
                disabled={!inputText.trim()}
                className="w-full bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 disabled:from-slate-900 disabled:to-slate-900 disabled:opacity-40 py-2 rounded-lg text-xs md:text-sm font-light tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Encode</span>
                <ArrowRight className="w-3 md:w-4 h-3 md:h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </button>

              {encodedOutput && (
                <div className="space-y-1 animate-fadeIn">
                  <label className="text-[10px] text-slate-400 mb-1 block tracking-wide">
                    ENCODED OUTPUT
                  </label>
                  <div className="bg-slate-900/70 border border-slate-700/50 rounded-lg p-2 md:p-3 relative">
                    <div className="font-mono text-lg md:text-xl break-all leading-relaxed pr-10">
                      {encodedOutput}
                    </div>
                    <button
                      onClick={() => copyToClipboard(encodedOutput, "encode")}
                      className="absolute top-2 md:top-3 right-2 md:right-3 p-1.5 md:p-2 bg-slate-800/80 hover:bg-slate-700/80 rounded-lg transition-all duration-300"
                      title="Copy to clipboard"
                    >
                      {copiedEncode ? (
                        <Check className="w-3 md:w-4 h-3 md:h-4 text-green-400" />
                      ) : (
                        <Copy className="w-3 md:w-4 h-3 md:h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                  {compressionStats && (
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono px-1">
                      <span>Original: {compressionStats.original}B</span>
                      <span>Compressed: {compressionStats.compressed}B</span>
                      <span className="text-slate-400">
                        ({compressionStats.ratio}% reduction)
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Decode Panel */}
          <div className="glass-panel p-3 md:p-4 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base md:text-lg font-light tracking-wide">
                Decode
              </h2>
              <button
                onClick={resetDecode}
                className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-slate-400 mb-1 block tracking-wide">
                  EMOJI SEQUENCE
                </label>
                <textarea
                  value={decodedInput}
                  onChange={(e) => setDecodedInput(e.target.value)}
                  placeholder="Paste emoji sequence..."
                  className="w-full h-20 md:h-24 bg-slate-900/50 border border-slate-700/50 rounded-lg px-3 py-2 text-lg md:text-xl focus:outline-none focus:border-slate-500 transition-all duration-300 resize-none placeholder:text-slate-600 placeholder:text-xs md:placeholder:text-sm font-mono"
                />
              </div>

              <button
                onClick={handleDecode}
                disabled={!decodedInput.trim()}
                className="w-full bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 disabled:from-slate-900 disabled:to-slate-900 disabled:opacity-40 py-2 rounded-lg text-xs md:text-sm font-light tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Decode</span>
                <ArrowRight className="w-3 md:w-4 h-3 md:h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </button>

              {decodedOutput && (
                <div className="space-y-1 animate-fadeIn">
                  <label className="text-[10px] text-slate-400 mb-1 block tracking-wide">
                    DECODED OUTPUT
                  </label>
                  <div className="bg-slate-900/70 border border-slate-700/50 rounded-lg p-2 md:p-3 relative">
                    <div className="text-xs md:text-sm break-words leading-relaxed pr-10">
                      {decodedOutput}
                    </div>
                    <button
                      onClick={() => copyToClipboard(decodedOutput, "decode")}
                      className="absolute top-2 md:top-3 right-2 md:right-3 p-1.5 md:p-2 bg-slate-800/80 hover:bg-slate-700/80 rounded-lg transition-all duration-300"
                      title="Copy to clipboard"
                    >
                      {copiedDecode ? (
                        <Check className="w-3 md:w-4 h-3 md:h-4 text-green-400" />
                      ) : (
                        <Copy className="w-3 md:w-4 h-3 md:h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Coming Soon Features */}
        <div className="grid md:grid-cols-2 gap-2 mb-3">
          <div className="glass-panel p-2 md:p-3 rounded-lg backdrop-blur-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[11px] md:text-xs font-light mb-0.5">
                  Shareable Links
                </h3>
                <p className="text-[9px] md:text-[10px] text-slate-500">
                  Generate instant decode links
                </p>
              </div>
              <span className="text-[9px] md:text-[10px] tracking-widest text-slate-600 font-mono">
                SOON
              </span>
            </div>
          </div>
          <div className="glass-panel p-2 md:p-3 rounded-lg backdrop-blur-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[11px] md:text-xs font-light mb-0.5">
                  Custom Emoji Styles
                </h3>
                <p className="text-[9px] md:text-[10px] text-slate-500">
                  Curated aesthetic emoji packs
                </p>
              </div>
              <span className="text-[9px] md:text-[10px] tracking-widest text-slate-600 font-mono">
                SOON
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center pt-3 md:pt-4 border-t border-white/5">
          <p className="text-[10px] md:text-xs text-slate-500 font-serif italic mb-2">
            Now communicate in Emojis!
          </p>
          <a
            href="https://portfolioxayush.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-[9px] md:text-[10px] text-slate-600 hover:text-slate-400 transition-colors duration-300 font-light tracking-wide group"
          >
            <span className="border-b border-slate-700 group-hover:border-slate-500 transition-colors duration-300">
              Created by Ayush
            </span>
          </a>
        </footer>
      </div>
    </div>
  );
}

export default App;
