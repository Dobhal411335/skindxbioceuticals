import type {
  HeroBannerConfigPayload,
  HeroBannerFormValues,
  HeroBannerSlideFormValues,
} from "@/types/hero-banner";

function isOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "#") return true;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export type HeroBannerFormErrors = {
  slides?: string;
};

function validateSlide(
  slide: HeroBannerSlideFormValues,
  index: number,
): string | null {
  const label = `Slide ${index + 1}`;

  if (slide.layoutType === "FULL_WIDTH") {
    if (!slide.mobileImage.url.trim() || !isHttpUrl(slide.mobileImage.url)) {
      return `${label}: mobile image is required`;
    }
    if (!slide.desktopImage.url.trim() || !isHttpUrl(slide.desktopImage.url)) {
      return `${label}: laptop image is required`;
    }
    if (!isOptionalUrl(slide.buttonUrl)) {
      return `${label}: invalid image click URL`;
    }
    return null;
  }

  if (!slide.mainHeading.trim()) {
    return `${label}: main heading is required`;
  }
  if (slide.mainHeading.trim().length > 300) {
    return `${label}: main heading must be 300 characters or fewer`;
  }
  if (!slide.buttonLabel.trim()) {
    return `${label}: button label is required`;
  }
  if (!isOptionalUrl(slide.buttonUrl)) {
    return `${label}: invalid button URL`;
  }

  if (slide.layoutType === "SPLIT_DUAL") {
    if (!slide.button2Label.trim()) {
      return `${label}: secondary button label is required`;
    }
    if (!isOptionalUrl(slide.button2Url)) {
      return `${label}: invalid secondary button URL`;
    }
    if (!slide.leftImage.url.trim() || !isHttpUrl(slide.leftImage.url)) {
      return `${label}: left side image URL is required`;
    }
    if (!slide.rightImage.url.trim() || !isHttpUrl(slide.rightImage.url)) {
      return `${label}: right side image URL is required`;
    }
    if (!isOptionalUrl(slide.leftImageClickUrl)) {
      return `${label}: invalid left image click URL`;
    }
    if (!isOptionalUrl(slide.rightImageClickUrl)) {
      return `${label}: invalid right image click URL`;
    }
  }

  if (slide.layoutType === "EDITORIAL_SPLIT") {
    if (!isOptionalUrl(slide.button2Url)) {
      return `${label}: invalid secondary button URL`;
    }
    if (!slide.desktopImage.url.trim() || !isHttpUrl(slide.desktopImage.url)) {
      return `${label}: right side laptop image is required`;
    }
  }

  if (slide.layoutType === "MULTI_IMAGE") {
    const filled = slide.gridImages.filter((image) => image.image.url.trim());
    if (filled.length < 4 || filled.length > 6) {
      return `${label}: add 4–6 associate brand images`;
    }
    for (const [gridIndex, image] of filled.entries()) {
      if (!isHttpUrl(image.image.url)) {
        return `${label}: grid image ${gridIndex + 1} URL is invalid`;
      }
      if (!isOptionalUrl(image.clickUrl)) {
        return `${label}: invalid grid image ${gridIndex + 1} click URL`;
      }
    }
  }

  return null;
}

export function validateHeroBannerForm(
  values: HeroBannerFormValues,
):
  | { success: true; data: HeroBannerFormValues }
  | { success: false; errors: HeroBannerFormErrors } {
  for (const [index, slide] of values.slides.entries()) {
    const error = validateSlide(slide, index);
    if (error) {
      return { success: false, errors: { slides: error } };
    }
  }

  return { success: true, data: values };
}

export function toHeroBannerPayload(
  values: HeroBannerFormValues,
): HeroBannerConfigPayload {
  return {
    slides: values.slides.map((slide, index) => {
      const isFullWidth = slide.layoutType === "FULL_WIDTH";
      const isSplit = slide.layoutType === "SPLIT_DUAL";
      const isEditorial = slide.layoutType === "EDITORIAL_SPLIT";
      const hasSecondaryButton =
        isSplit || slide.layoutType === "MULTI_IMAGE" || isEditorial;
      const hasDesktopImage = isFullWidth || isEditorial;
      const isMulti = slide.layoutType === "MULTI_IMAGE";

      return {
        layoutType: slide.layoutType,
        order: Number.isFinite(slide.order) ? slide.order : index,
        active: slide.active,
        mobileImageUrl: isFullWidth ? slide.mobileImage.url.trim() : "",
        mobileImagePublicId: isFullWidth ? slide.mobileImage.publicId.trim() : "",
        desktopImageUrl: hasDesktopImage ? slide.desktopImage.url.trim() : "",
        desktopImagePublicId: hasDesktopImage
          ? slide.desktopImage.publicId.trim()
          : "",
        miniHeading: isFullWidth ? "" : slide.miniHeading.trim(),
        mainHeading: isFullWidth ? "" : slide.mainHeading.trim(),
        description: isFullWidth ? "" : slide.description.trim(),
        buttonLabel: isFullWidth ? "" : slide.buttonLabel.trim(),
        // FULL_WIDTH stores the banner image click destination in buttonUrl.
        buttonUrl: slide.buttonUrl.trim(),
        button2Label: hasSecondaryButton ? slide.button2Label.trim() : "",
        button2Url: hasSecondaryButton ? slide.button2Url.trim() : "",
        leftImageUrl: isSplit ? slide.leftImage.url.trim() : "",
        leftImagePublicId: isSplit ? slide.leftImage.publicId.trim() : "",
        leftImageClickUrl: isSplit ? slide.leftImageClickUrl.trim() : "",
        rightImageUrl: isSplit ? slide.rightImage.url.trim() : "",
        rightImagePublicId: isSplit ? slide.rightImage.publicId.trim() : "",
        rightImageClickUrl: isSplit ? slide.rightImageClickUrl.trim() : "",
        gridImages: isMulti
          ? slide.gridImages
              .filter((image) => image.image.url.trim())
              .map((image, imageIndex) => ({
                imageUrl: image.image.url.trim(),
                imagePublicId: image.image.publicId.trim(),
                alt: image.alt.trim(),
                clickUrl: image.clickUrl.trim(),
                order: imageIndex,
              }))
          : [],
      };
    }),
  };
}
