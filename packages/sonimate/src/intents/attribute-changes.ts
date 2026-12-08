export function watchAttribute(
  element: Element,
  attribute: string,
  onChange: (value: string | null) => void,
): MutationObserver {
  const observer = new MutationObserver((records) => {
    records.forEach((_, index) => {
      onChange(records[index + 1]?.oldValue ?? element.getAttribute(attribute));
    });
  });
  observer.observe(element, {
    attributes: true,
    attributeFilter: [attribute],
    attributeOldValue: true,
  });
  return observer;
}
