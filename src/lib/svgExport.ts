// Resolve theme tokens so exported charts work outside the app's stylesheets.
export function serializeSvg(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const style = getComputedStyle(svg);

  for (const element of [clone, ...clone.querySelectorAll('*')]) {
    for (const attribute of [...element.attributes]) {
      if (!attribute.value.includes('var(')) continue;
      const resolved = attribute.value.replace(/var\((--[\w-]+)\)/g, (_, token: string) => {
        const value = style.getPropertyValue(token).trim();
        if (!value) throw new Error(`Missing SVG theme token: ${token}`);
        return value;
      });
      element.setAttribute(attribute.name, resolved);
    }
  }

  return new XMLSerializer().serializeToString(clone);
}
