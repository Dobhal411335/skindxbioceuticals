export const endpoints = {
  auth: {
    adminLogin: "/auth/admin/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  admin: {
    sites: "/admin/sites",
    dashboard: (siteCode: string) => `/admin/sites/${siteCode}/dashboard`,
    companyBasicInfo: (siteCode: string) =>
      `/admin/sites/${siteCode}/company-basic-info`,
    navbarSections: (siteCode: string) =>
      `/admin/sites/${siteCode}/navbar-sections`,
    navbarConfig: (siteCode: string) =>
      `/admin/sites/${siteCode}/navbar-sections/config`,
    navbarSection: (siteCode: string, sectionId: string) =>
      `/admin/sites/${siteCode}/navbar-sections/${sectionId}`,
    socialPosts: (siteCode: string) =>
      `/admin/sites/${siteCode}/social-posts`,
    socialPost: (siteCode: string, postId: string) =>
      `/admin/sites/${siteCode}/social-posts/${postId}`,
    gallery: (siteCode: string) => `/admin/sites/${siteCode}/gallery`,
    galleryItem: (siteCode: string, itemId: string) =>
      `/admin/sites/${siteCode}/gallery/${itemId}`,
    customerReviews: (siteCode: string) =>
      `/admin/sites/${siteCode}/customer-reviews`,
    customerReview: (siteCode: string, reviewId: string) =>
      `/admin/sites/${siteCode}/customer-reviews/${reviewId}`,
    footer: (siteCode: string) => `/admin/sites/${siteCode}/footer`,
    topAdvertisement: (siteCode: string) =>
      `/admin/sites/${siteCode}/top-advertisement`,
    popupBanner: (siteCode: string) =>
      `/admin/sites/${siteCode}/popup-banner`,
    aboutUsBanner: (siteCode: string) =>
      `/admin/sites/${siteCode}/about-us-banner`,
    promoBanners: (siteCode: string) =>
      `/admin/sites/${siteCode}/promo-banners`,
    collectionBanners: (siteCode: string) =>
      `/admin/sites/${siteCode}/collection-banners`,
    faq: (siteCode: string) => `/admin/sites/${siteCode}/faq`,
    insights: (siteCode: string) => `/admin/sites/${siteCode}/insights`,
    heroBanners: (siteCode: string) =>
      `/admin/sites/${siteCode}/hero-banners`,
    clinicalConfidence: (siteCode: string) =>
      `/admin/sites/${siteCode}/clinical-confidence`,
    craftsmanship: (siteCode: string) =>
      `/admin/sites/${siteCode}/craftsmanship`,
    colorPalette: (siteCode: string) =>
      `/admin/sites/${siteCode}/color-palette`,
    categories: (siteCode: string) =>
      `/admin/sites/${siteCode}/category`,
    category: (siteCode: string, categoryId: string) =>
      `/admin/sites/${siteCode}/category/${categoryId}`,
    subcategories: (siteCode: string, categoryId: string) =>
      `/admin/sites/${siteCode}/category/${categoryId}/subcategories`,
    subcategory: (
      siteCode: string,
      categoryId: string,
      subcategoryId: string,
    ) =>
      `/admin/sites/${siteCode}/category/${categoryId}/subcategories/${subcategoryId}`,
    subcategoryById: (siteCode: string, subcategoryId: string) =>
      `/admin/sites/${siteCode}/subcategories/${subcategoryId}`,
    subcategoryProducts: (siteCode: string, subcategoryId: string) =>
      `/admin/sites/${siteCode}/subcategories/${subcategoryId}/products`,
    subcategoryProduct: (
      siteCode: string,
      subcategoryId: string,
      productId: string,
    ) =>
      `/admin/sites/${siteCode}/subcategories/${subcategoryId}/products/${productId}`,
    directProducts: (siteCode: string) =>
      `/admin/sites/${siteCode}/products/direct`,
    directProduct: (siteCode: string, productId: string) =>
      `/admin/sites/${siteCode}/products/direct/${productId}`,
    products: (siteCode: string) => `/admin/sites/${siteCode}/products`,
    product: (siteCode: string, productId: string) =>
      `/admin/sites/${siteCode}/products/${productId}`,
    productEdit: (siteCode: string, productId: string) =>
      `/admin/sites/${siteCode}/products/${productId}/edit`,
    productCatalogColors: (siteCode: string) =>
      `/admin/sites/${siteCode}/products/catalog-colors`,
    productCatalogTags: (siteCode: string) =>
      `/admin/sites/${siteCode}/products/catalog-tags`,
    productSection: (
      siteCode: string,
      productId: string,
      section: string,
    ) => `/admin/sites/${siteCode}/products/${productId}/sections/${section}`,
    productEditorialReview: (
      siteCode: string,
      productId: string,
      reviewId: string,
    ) =>
      `/admin/sites/${siteCode}/products/${productId}/sections/reviews/${reviewId}`,
    coupons: (siteCode: string) => `/admin/sites/${siteCode}/coupons`,
    coupon: (siteCode: string, couponId: string) =>
      `/admin/sites/${siteCode}/coupons/${couponId}`,
    blogs: (siteCode: string) => `/admin/sites/${siteCode}/blogs`,
    blog: (siteCode: string, blogId: string) =>
      `/admin/sites/${siteCode}/blogs/${blogId}`,
    webpages: (siteCode: string) => `/admin/sites/${siteCode}/webpages`,
    webpage: (siteCode: string, webpageId: string) =>
      `/admin/sites/${siteCode}/webpages/${webpageId}`,
    doctors: (siteCode: string) => `/admin/sites/${siteCode}/doctors`,
    doctor: (siteCode: string, doctorId: string) =>
      `/admin/sites/${siteCode}/doctors/${doctorId}`,
    doctorPage: (siteCode: string) => `/admin/sites/${siteCode}/doctor-page`,
    doctorAppointments: (siteCode: string) =>
      `/admin/sites/${siteCode}/doctor-appointments`,
    doctorAppointment: (siteCode: string, appointmentId: string) =>
      `/admin/sites/${siteCode}/doctor-appointments/${appointmentId}`,
    careerApplications: (siteCode: string) =>
      `/admin/sites/${siteCode}/career-applications`,
    careerApplication: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/career-applications/${applicationId}`,
    careerApplicationResume: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/career-applications/${applicationId}/resume-access`,
    enquiries: (siteCode: string) => `/admin/sites/${siteCode}/enquiries`,
    enquiry: (siteCode: string, enquiryId: string) =>
      `/admin/sites/${siteCode}/enquiries/${enquiryId}`,
    vendorApplications: (siteCode: string) =>
      `/admin/sites/${siteCode}/vendors/applications`,
    vendorApplication: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/vendors/applications/${applicationId}`,
    vendorApplicationStatus: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/vendors/applications/${applicationId}/status`,
    vendorCredentials: (siteCode: string) =>
      `/admin/sites/${siteCode}/vendors/credentials`,
    vendorCredentialActive: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/vendors/credentials/${applicationId}/active`,
    vendorCredentialRegenerate: (siteCode: string, applicationId: string) =>
      `/admin/sites/${siteCode}/vendors/credentials/${applicationId}/regenerate-password`,
    ordersOnlineLog: (siteCode: string) =>
      `/admin/sites/${siteCode}/orders/online-log`,
    ordersCancelled: (siteCode: string) =>
      `/admin/sites/${siteCode}/orders/cancelled`,
    ordersVendor: (siteCode: string) =>
      `/admin/sites/${siteCode}/orders/vendor`,
    ordersEnquiry: (siteCode: string) =>
      `/admin/sites/${siteCode}/orders/enquiry`,
    orderDetail: (siteCode: string, orderId: string) =>
      `/admin/sites/${siteCode}/orders/${orderId}`,
    orderUpdateStatus: (siteCode: string, orderId: string) =>
      `/admin/sites/${siteCode}/orders/${orderId}/status`,
    stock: (siteCode: string) => `/admin/sites/${siteCode}/stock`,
    stockVariant: (siteCode: string, variantId: string) =>
      `/admin/sites/${siteCode}/stock/variants/${variantId}`,
    productPrices: (siteCode: string) =>
      `/admin/sites/${siteCode}/product-prices`,
    productPricesApply: (siteCode: string) =>
      `/admin/sites/${siteCode}/product-prices/apply`,
    newsletterSubscribers: (siteCode: string) =>
      `/admin/sites/${siteCode}/newsletter/subscribers`,
    newsletterSend: (siteCode: string) =>
      `/admin/sites/${siteCode}/newsletter/send`,
  },
  media: {
    uploadImage: "/media/images",
    uploadVideo: "/media/videos",
    uploadDocument: "/media/documents",
    bulkDelete: "/media/bulk-delete",
  },
} as const;
