import { useState } from 'react';

export default function ColorPalette({ colorPalette }) {
  const [copiedColor, setCopiedColor] = useState(null);

  const copyToClipboard = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const ColorSwatch = ({ color, label }) => (
    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
      <button
        onClick={() => copyToClipboard(color.hex)}
        className="relative group"
        title="Click to copy"
      >
        <div
          className="w-16 h-16 rounded-lg border-2 border-slate-200 shadow-sm cursor-pointer"
          style={{ backgroundColor: color.hex }}
        ></div>
        {copiedColor === color.hex && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg text-white text-xs">
            Copied!
          </div>
        )}
      </button>
      <div className="flex-1">
        <div className="font-mono text-sm font-medium text-slate-900">{color.hex}</div>
        {label && <div className="text-xs text-slate-600 mt-1">{label}</div>}
        {color.usage && <div className="text-xs text-slate-500 mt-1">{color.usage}</div>}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Primary Color */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Primary Color</h3>
        <ColorSwatch color={colorPalette.primary} />
        <p className="text-sm text-slate-600 mt-2 italic">{colorPalette.primary.reasoning}</p>
      </div>

      {/* Secondary Colors */}
      {colorPalette.secondary?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Secondary Colors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {colorPalette.secondary.map((color, index) => (
              <ColorSwatch key={index} color={color} />
            ))}
          </div>
        </div>
      )}

      {/* Accent Colors */}
      {colorPalette.accent?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Accent Colors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {colorPalette.accent.map((color, index) => (
              <ColorSwatch key={index} color={color} />
            ))}
          </div>
        </div>
      )}

      {/* Text Colors */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Text Colors</h3>
        <div className="space-y-3">
          <ColorSwatch color={colorPalette.text.heading} label="Headings" />
          <ColorSwatch color={colorPalette.text.body} label="Body Text" />
          <ColorSwatch color={colorPalette.text.muted} label="Muted Text" />
          <ColorSwatch color={colorPalette.text.link.default} label="Link (Default)" />
          <ColorSwatch color={colorPalette.text.link.hover} label="Link (Hover)" />
        </div>
      </div>

      {/* Color Theory */}
      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-3">Color Theory</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Scheme:</span>
            <span className="font-medium">{colorPalette.colorTheory.scheme}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Temperature:</span>
            <span className="font-medium">{colorPalette.colorTheory.temperature}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Saturation:</span>
            <span className="font-medium">{colorPalette.colorTheory.saturation}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Accessibility:</span>
            <span className="font-medium">{colorPalette.colorTheory.accessibility.textContrast}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
