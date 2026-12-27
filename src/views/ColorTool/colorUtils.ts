type RGB = [number, number, number];

export const parseColor = (input: string): RGB => {
  const value = input.trim();
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value);
  if (hex) {
    const digits =
      hex[1].length === 3
        ? [...hex[1]].map(character => character + character).join('')
        : hex[1];
    return [
      parseInt(digits.slice(0, 2), 16),
      parseInt(digits.slice(2, 4), 16),
      parseInt(digits.slice(4, 6), 16),
    ];
  }
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(
    value,
  );
  if (rgb) {
    const channels: RGB = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    if (channels.every(channel => channel <= 255)) return channels;
  }
  const hsl =
    /^hsl\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i.exec(
      value,
    );
  if (hsl) {
    const hue = Number(hsl[1]);
    const saturation = Number(hsl[2]) / 100;
    const lightness = Number(hsl[3]) / 100;
    if (hue <= 360 && saturation <= 1 && lightness <= 1) {
      const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
      const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
      const offset = lightness - chroma / 2;
      const sector = Math.floor((hue % 360) / 60);
      const channels: RGB[] = [
        [chroma, x, 0],
        [x, chroma, 0],
        [0, chroma, x],
        [0, x, chroma],
        [x, 0, chroma],
        [chroma, 0, x],
      ];
      const [red, green, blue] = channels[sector];
      return [
        Math.round((red + offset) * 255),
        Math.round((green + offset) * 255),
        Math.round((blue + offset) * 255),
      ];
    }
  }
  throw new Error(
    'Use #RGB, #RRGGBB, rgb(r, g, b), or hsl(h, s%, l%) with valid values.',
  );
};

export const describeColor = (rgb: RGB) => {
  const [red, green, blue] = rgb.map(channel => channel / 255);
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const delta = maximum - minimum;
  const lightness = (maximum + minimum) / 2;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (delta !== 0) {
    if (maximum === red) hue = ((green - blue) / delta) % 6;
    else if (maximum === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
  }
  hue = (hue * 60 + 360) % 360;
  const hex =
    `#${rgb.map(channel => channel.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  const rgbText = `rgb(${rgb.join(', ')})`;
  const hsl = `hsl(${Math.round(hue)}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`;
  const linear = rgb.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance =
    0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  const contrastWhite = `${(1.05 / (luminance + 0.05)).toFixed(2)}:1`;
  const contrastBlack = `${((luminance + 0.05) / 0.05).toFixed(2)}:1`;
  return {
    hex,
    rgb: rgbText,
    hsl,
    contrastWhite,
    contrastBlack,
    output: `HEX: ${hex}\nRGB: ${rgbText}\nHSL: ${hsl}\nContrast with white: ${contrastWhite}\nContrast with black: ${contrastBlack}`,
  };
};
