# Mobile Device Testing Breakpoints

## Real Device Viewport Sizes (in CSS pixels)

### iPhone Series
- iPhone SE (3rd gen): 375×667 (320px at 1.17x zoom)
- iPhone 12/13/14 mini: 375×812
- iPhone 12/13/14: 390×844
- iPhone 12/13/14 Pro: 393×852
- iPhone 14 Plus: 428×926
- iPhone 14 Pro Max: 430×932

### Popular Android Phones
- Samsung Galaxy S21: 360×800
- Samsung Galaxy S21 Ultra: 384×854
- Google Pixel 6: 393×851
- Google Pixel 7 Pro: 412×892

### Tablet Sizes
- iPad Mini: 768×1024
- iPad Air: 820×1180
- iPad Pro 11": 834×1194
- iPad Pro 12.9": 1024×1366

## Current Tailwind Breakpoints
- `sm:` 640px (tablet)
- `md:` 768px (desktop)
- `lg:` 1024px (large desktop)
- `xl:` 1280px (extra large)
- `2xl:` 1536px (ultra wide)

## Custom Breakpoints Implemented
- `min-[375px]:` iPhone SE and above
- `min-[414px]:` iPhone Plus and above
- `min-[768px]:` iPad and above

## Testing Recommendations
1. **Real Device Testing** (Most Accurate)
   - Test on actual iPhone, Android, and iPad devices
   - Use Safari on iPhone, Chrome on Android
   - Test both portrait and landscape orientations

2. **Chrome DevTools Responsive Mode**
   - Press F12 → Toggle device toolbar (Ctrl+Shift+M)
   - Select specific device presets (iPhone 12, Samsung Galaxy S21)
   - Test custom viewport sizes: 320px, 375px, 390px, 414px, 768px

3. **Firefox Responsive Design Mode**
   - F12 → Responsive Design Mode button
   - Better for testing CSS breakpoints
   - Shows actual computed styles

4. **Testing Checklist**
   - ✅ 320px: Very small phones (minimum width)
   - ✅ 360px: Samsung Galaxy S21 (common Android)
   - ✅ 375px: iPhone SE, iPhone 12 mini
   - ✅ 390px: iPhone 12/13/14 (most common)
   - ✅ 414px: iPhone Plus series
   - ✅ 768px: iPad Mini, tablets
   - ✅ 1024px: iPad Pro, desktop

5. **Accessibility Testing**
   - Test with 150% and 200% zoom
   - Test with different font sizes
   - Verify touch targets are 44px minimum
   - Check color contrast ratios