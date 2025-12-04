# 🎨 Design System & Component Guide

## Quick Start - Using Design Components

This guide helps you maintain consistency when adding new features or components to the Fuel EU Maritime Dashboard.

---

## 📦 Component Library

### 1. Card Component

**Use for**: Content containers, data displays, action panels

```tsx
<div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card hover:shadow-card-hover transition">
  {/* Content */}
</div>
```

**Variants**:
- **Standard**: Default slate colors
- **Success**: bg-green-900/20, border-green-700/50
- **Warning**: bg-amber-900/20, border-amber-700/50
- **Error**: bg-red-900/20, border-red-700/50

---

### 2. Button Component

#### Primary Button (Default Action)
```tsx
<button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-600 shadow-lg transition">
  Action
</button>
```

#### Success Button (Positive Action)
```tsx
<button className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg font-semibold hover:from-green-700 hover:to-green-600 shadow-lg transition">
  Confirm
</button>
```

#### Disabled Button
```tsx
<button disabled className="px-6 py-3 bg-slate-700 text-slate-400 rounded-lg font-semibold cursor-not-allowed">
  Disabled
</button>
```

#### Icon Button
```tsx
<button className="px-4 py-2 rounded-lg font-medium transition bg-slate-700 text-slate-300 hover:bg-slate-600">
  <span className="mr-2">🎯</span>
  Action with Icon
</button>
```

---

### 3. Input Component

#### Text Input
```tsx
<input
  type="text"
  placeholder="Enter value..."
  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
/>
```

#### Select Dropdown
```tsx
<select className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition">
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

#### Number Input
```tsx
<input
  type="number"
  min="0"
  placeholder="Enter amount..."
  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
/>
```

---

### 4. Badge Component

#### Status Badge - Compliant
```tsx
<span className="inline-flex items-center gap-2 px-3 py-1 bg-green-900/30 text-green-300 rounded-full text-sm font-medium border border-green-700/50">
  <span>✓</span>
  Compliant
</span>
```

#### Status Badge - Non-Compliant
```tsx
<span className="inline-flex items-center gap-2 px-3 py-1 bg-red-900/30 text-red-300 rounded-full text-sm font-medium border border-red-700/50">
  <span>✕</span>
  Non-Compliant
</span>
```

#### Info Badge
```tsx
<span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-900/30 text-blue-300 rounded-full text-sm font-medium border border-blue-700/50">
  <span>ℹ️</span>
  Pending
</span>
```

#### Metric Badge
```tsx
<span className="px-3 py-1 bg-slate-700 text-slate-200 rounded-full text-xs font-medium">
  HFO
</span>
```

---

### 5. Alert Component

#### Error Alert
```tsx
<div className="bg-red-900/20 border border-red-700 text-red-200 px-6 py-4 rounded-lg flex items-start gap-3 animate-slide-down">
  <span className="text-2xl">⚠️</span>
  <div>
    <p className="font-semibold">Error Message</p>
    <p className="text-sm mt-1">Additional details here</p>
  </div>
</div>
```

#### Success Alert
```tsx
<div className="bg-green-900/20 border border-green-700 text-green-200 px-6 py-4 rounded-lg flex items-start gap-3 animate-slide-down">
  <span className="text-2xl">✓</span>
  <div>
    <p className="font-semibold">Success Message</p>
    <p className="text-sm mt-1">Additional details here</p>
  </div>
</div>
```

#### Info Alert
```tsx
<div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
  <h4 className="text-sm font-semibold text-blue-300 mb-3 flex items-center gap-2">
    <span>ℹ️</span>
    Information
  </h4>
  <p className="text-sm text-slate-300">Info content here</p>
</div>
```

---

### 6. Table Component

#### Table Header
```tsx
<table className="w-full">
  <thead>
    <tr className="bg-gradient-to-r from-slate-700 to-slate-600 border-b border-slate-700">
      <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Column</th>
    </tr>
  </thead>
  {/* Body */}
</table>
```

#### Table Row
```tsx
<tr className="hover:bg-slate-700/50 transition">
  <td className="px-6 py-4 text-white font-semibold">Row Label</td>
  <td className="px-6 py-4 text-slate-300">Data Value</td>
</tr>
```

#### Table with Status
```tsx
<tr className="hover:bg-slate-700/50 transition border-l-4 border-blue-500">
  <td className="px-6 py-4 text-white font-semibold">Baseline Route</td>
</tr>
```

---

### 7. KPI Card Component

#### Blue KPI Card
```tsx
<div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 shadow-card border border-blue-500/20">
  <div className="text-blue-100 text-sm font-medium mb-2">KPI Label</div>
  <div className="text-3xl font-bold text-white">123</div>
</div>
```

#### Green KPI Card (Positive)
```tsx
<div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 shadow-card border border-green-500/20">
  <div className="text-green-100 text-sm font-medium mb-2">KPI Label</div>
  <div className="text-3xl font-bold text-white">123</div>
</div>
```

#### Mixed Status KPI
```tsx
<div className={`bg-gradient-to-br rounded-lg p-6 shadow-card border transition ${
  value >= 0 
    ? 'from-green-900/20 to-green-800/10 border-green-600/30' 
    : 'from-red-900/20 to-red-800/10 border-red-600/30'
}`}>
  <p className="text-slate-400 text-sm font-medium mb-3">Status</p>
  <p className={`text-4xl font-bold ${value >= 0 ? 'text-green-300' : 'text-red-300'}`}>
    {value.toFixed(2)}
  </p>
</div>
```

---

### 8. Loading Component

#### Spinner
```tsx
<div className="flex items-center justify-center py-12">
  <div className="text-center">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
    <p className="text-slate-400">Loading...</p>
  </div>
</div>
```

#### Button Loading State
```tsx
<button disabled className="...">
  <span className="flex items-center justify-center gap-2">
    <span className="animate-spin">⏳</span>
    Processing...
  </span>
</button>
```

---

### 9. Toggle Button (Checkbox Style)

#### Toggle Button
```tsx
<button
  onClick={() => handleToggle(item)}
  className={`p-4 rounded-lg border-2 transition font-medium text-center ${
    isSelected
      ? 'border-blue-500 bg-blue-900/30 text-blue-300 shadow-lg'
      : 'border-slate-600 bg-slate-700 text-slate-300 hover:border-slate-500'
  }`}
>
  <div className="text-lg mb-2">{isSelected ? '✓' : '○'}</div>
  <div className="font-mono">Item Label</div>
</button>
```

---

### 10. Section Header Component

#### Primary Section Header
```tsx
<div>
  <h2 className="text-3xl font-bold text-white mb-2">Section Title</h2>
  <p className="text-slate-400">Description or subtitle</p>
</div>
```

#### With Icon
```tsx
<div className="flex items-center gap-3 mb-4">
  <span className="text-4xl">🎯</span>
  <h2 className="text-3xl font-bold text-white">Section Title</h2>
</div>
```

---

## 🎨 Color Usage Guidelines

### Text Colors
```
- Primary text: text-white
- Secondary text: text-slate-300
- Muted text: text-slate-400
- Accent text: text-blue-300, text-green-300
- Error text: text-red-300
- Warning text: text-amber-300
```

### Background Colors
```
- Cards: bg-slate-800
- Inputs: bg-slate-700
- Hover states: bg-slate-700/50 (with transition)
- Overlays: bg-[color]-900/20 for subtle backgrounds
- Gradients: from-[primary] to-[secondary]
```

### Border Colors
```
- Default: border-slate-700
- Hover: border-slate-600
- Accent: border-blue-500/50
- Subtle: border-slate-600/30
```

---

## 🎯 Typography Guidelines

### Heading Sizes
```
- Page Title (h1): text-4xl font-bold
- Section Title (h2): text-3xl font-bold
- Subsection (h3): text-lg font-bold
- Label (h4): text-sm font-semibold
```

### Text Styles
```
- Data values: font-mono, text-slate-300
- Labels: text-sm font-semibold, text-blue-300
- Help text: text-xs text-slate-400
- Badges: text-xs font-medium
```

---

## ✨ Animation Usage

### Fade In (Default for new content)
```tsx
<div className="animate-fade-in">
  Content appears with fade effect
</div>
```

### Slide Down (For notifications)
```tsx
<div className="animate-slide-down">
  Alert messages slide down smoothly
</div>
```

### Spin (For loading states)
```tsx
<span className="animate-spin">⏳</span>
```

### Pulse (For attention)
```tsx
<div className="animate-pulse-subtle">
  Subtle pulsing effect
</div>
```

---

## 📐 Spacing Standards

### Padding
```
- Card padding: p-6
- Section padding: py-8, px-4 (or px-6 on desktop)
- Element padding: p-3 or p-4
- Button padding: px-6 py-3 (or px-4 py-2 for small)
```

### Margins
```
- Between sections: mb-6 or my-8
- Between elements: mb-4 or gap-4 (in flex)
- Text margins: mt-1 or mt-2
```

### Gaps (Flexbox/Grid)
```
- Standard gap: gap-4
- Tight gap: gap-2
- Loose gap: gap-6 or gap-8
```

---

## 🚀 Component Templates

### New Tab Component Template
```tsx
import React, { useEffect, useState } from 'react';

export const NewTab: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch logic
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-700 text-red-200 px-6 py-4 rounded-lg">
        <p className="font-semibold">Error</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Tab Title</h2>
        <p className="text-slate-400">Tab description</p>
      </div>

      {/* Content */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
        {/* Content here */}
      </div>
    </div>
  );
};
```

---

## ✅ Design Checklist for New Features

- [ ] Uses dark theme (slate-800/900)
- [ ] Has consistent card styling
- [ ] Buttons use gradient fills
- [ ] Hover states defined for interactive elements
- [ ] Loading state implemented
- [ ] Error handling with alert component
- [ ] Success feedback provided
- [ ] Responsive design tested
- [ ] Accessibility considered (contrast, keyboard)
- [ ] Animations are smooth (no jank)
- [ ] Typography hierarchy followed
- [ ] Spacing consistent with guidelines
- [ ] Color palette matches design system

---

## 🎓 Design Principles

1. **Dark First** - All designs assume dark theme
2. **Gradient Accents** - Use gradients for emphasis, not everywhere
3. **Semantic Colors** - Green=good, Red=bad, Blue=info, Amber=warning
4. **Clear Hierarchy** - Size and weight guide attention
5. **Consistent Spacing** - Use multiples of 4px
6. **Performance** - Prefer Tailwind over custom CSS
7. **Accessibility** - High contrast, keyboard support
8. **Micro-interactions** - Smooth transitions, clear feedback

---

## 📚 Reference

- Tailwind CSS: https://tailwindcss.com/docs
- Color Palette: Slate, Blue, Green, Red, Amber
- Fonts: System fonts (built-in)
- Icons: Emoji only (no icon library)
- Animations: Defined in tailwind.config.js

