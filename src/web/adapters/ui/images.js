import { el, button } from "./elements.js";
export function files(form, existing, say) {
  let pending = 0;
  function attach(file) {
    if (
      !/^image\/(jpeg|png|gif|webp|avif)$/i.test(file.type) ||
      file.size > 4000000
    ) {
      say("Image incompatible ou supérieure à 4 Mo.");
      return;
    }
    const reader = new FileReader();
    pending++;
    form.querySelector("[type=submit]").disabled = true;
    reader.onload = () => {
      images.push(reader.result);
      previews();
    };
    reader.onerror = () => say("Impossible de lire cette image");
    reader.onloadend = () => {
      if (!--pending) form.querySelector("[type=submit]").disabled = false;
    };
    reader.readAsDataURL(file);
  }
  const images = [...(existing || [])],
    gallery = el(form, "div", "row");
  form.onpaste = (e) => {
    const pics = Array.from(e.clipboardData?.files || []).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (pics.length) {
      e.preventDefault();
      pics.forEach((f) => attach(f));
      previews();
    }
  };
  function previews() {
    gallery.replaceChildren();
    images.forEach((url, i) => {
      const b = button(gallery, "", "", () => {
        images.splice(i, 1);
        previews();
      });
      const img = el(b, "img");
      img.src = url;
      img.alt = "Image " + (i + 1);
      el(b, "small", "", " Retirer ×");
    });
  }
  previews();
  const bar = el(form, "div", "split"),
    up = el(bar, "label", "file", "＋ Images"),
    file = el(up, "input");
  file.type = "file";
  file.accept = "image/*";
  file.multiple = true;
  file.onchange = () => {
    for (const f of file.files) if (f.type.startsWith("image/")) attach(f);
    previews();
    file.value = "";
  };
  el(bar, "button", "primary", "Enregistrer").type = "submit";
  return images;
}
