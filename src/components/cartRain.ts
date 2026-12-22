export const CART_BUTTON_ID = "cart-button";

/** Palloja sataa mustan ostoskorinapin sisällä ja kori heilahtaa. Mikään ei näy napin ulkopuolella. */
export function rainIntoCart(color = "valkoinen") {
  const cart = document.getElementById(CART_BUTTON_ID);
  if (!cart || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const w = cart.offsetWidth, h = cart.offsetHeight;
  const tints = color === "keltainen" ? ["keltainen"] : color === "värillinen" ? ["oranssi", "pinkki", "keltainen"] : ["valkoinen"];

  const layer = document.createElement("span");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none";
  cart.append(layer);

  const COUNT = 16, FALL = 620, GAP = 60;
  const falls = Array.from({ length: COUNT }, (_, i) => {
    const size = 8 + Math.random() * 4;
    const img = new Image(size, size);
    img.src = `/pallo/${tints[i % tints.length]}-mint.svg`;
    // Tasaisesti napin leveydelle, mutta satunnaisessa järjestyksessä
    const x = 6 + (((i * 7) % COUNT) + Math.random()) / COUNT * (w - 12 - size);
    img.style.cssText = `position:absolute;left:${x}px;top:0;width:${size}px;height:${size}px;max-width:none`;
    layer.append(img);
    const at = (y: number, r: number) => `translateY(${y}px) rotate(${r}deg)`;
    const floor = h - size - 2;
    return img.animate(
      [
        { transform: at(-size - 2, 0), easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: at(floor, 140), offset: 0.55, easing: "ease-out" },
        { transform: at(floor - 8, 190), offset: 0.75, easing: "ease-in" },
        { transform: at(h + 2, 260) },
      ],
      { duration: FALL, delay: i * GAP, fill: "both" },
    ).finished;
  });
  const swing = [0, -7, 6, -7, 6, -5, 4, -2, 0].map((d) => ({ transform: `rotate(${d}deg)` }));
  cart.animate(swing, { duration: 1150, delay: 280, easing: "ease-in-out" });
  void Promise.allSettled(falls).then(() => layer.remove());
}
