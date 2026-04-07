export type OrderDetails = {
  customerName: string;
  artPieceName: string;
  sizeAndPrice: string;
  frameDescriptionSizeAndPrice?: string;
};

export type FramerDetails = {
  framerName: string;
  quantity: number;
  sizes: string;
  selectedFrame: string;
  shopName?: string;
  street?: string;
  area?: string;
  poBox?: string;
  artDescription?: string;
};

export type DeliveryDetails = {
  customerName: string;
  interiorDesignerName?: string;
  date: string;
  timeSlot: string;
  address?: string;
  phone?: string;
};

export const EmailTemplates = {
  // 1) ORDER RECEIVED & INVOICE ATTACHMENT
  orderReceived: (data: OrderDetails) => `Dear ${data.customerName},

Thank you for choosing Art Masons. We are delighted to confirm that we have received your order for:

${data.artPieceName}, ${data.sizeAndPrice}
${data.frameDescriptionSizeAndPrice ? data.frameDescriptionSizeAndPrice : ''}

Our team is currently reviewing the details of your selection. Once your funds have cleared, we will commission your artist to begin the meticulous process of hand-painting your bespoke piece.

We look forward to bringing this vision to life in your space.

Warm regards,
The Art Masons Team`,

  // 2A) FUNDS CLEARED & PAINTING COMMENCED
  fundsClearedCommenced: (data: { customerName: string }) => `Hi ${data.customerName},

We are pleased to confirm that your payment has been successfully processed.

Your bespoke artwork is now in the hands of our master artist, where each brushstroke is being applied with exceptional care and precision.

Warm regards, 
The Art Masons Team`,

  // 2B) IF FRAMING HAS NOT BEEN TAKEN YET
  fundsClearedNeedsFraming: (data: { customerName: string }) => `Hi ${data.customerName},

We are pleased to confirm that your payment has been successfully processed.

Your bespoke artwork is now in the hands of our master artist, where each brushstroke is being applied with exceptional care and precision.
As your artwork progresses, we invite you to consider your preferred stretching and framing options.

Our team has carefully curated a selection of framing options tailored to complement both your artwork and interior aesthetic:

Option A: Matte black wooden frame
Option B: Matte white wooden frame
Option C: Raw oak wooden frame
Option D: Metallic champagne foil wooden frame

Kindly confirm your preferred option so we can proceed with securing your frame and coordinating the next stage.

Warm regards,
The Art Masons Team`,

  // 3) REQUEST TO FRAMER
  requestToFramer: (data: FramerDetails) => `Dear ${data.framerName},

We have a new project ready for your expertise. Kindly provide availability for the stretching, framing, and installation of the following:

Art Quantity: ${data.quantity}
Sizes: ${data.sizes}
Selected Frame: ${data.selectedFrame}

The artwork is currently in production, with an estimated arrival timeframe of approximately 7 weeks including shipping.

Please confirm availability of the selected frame, or the closest alternative, including imagery.

The artwork will be delivered directly to your premises:

Framer Shop Name: ${data.shopName || ''}
Street: ${data.street || ''}
Area: ${data.area || ''}
PO Box: ${data.poBox || ''}

Additionally, please provide your estimated lead time for completion once the artwork arrives at your workshop.

Warm regards,
The Art Masons Team`,

  // 4) PAYMENT LINK FOR FRAMING & INSTALLATION
  paymentLinkFraming: (data: { customerName: string; paymentLink: string }) => `Hi ${data.customerName},

Following your frame selection, we are ready to proceed with the final stage of your project.

Please find the payment link below for the stretching, framing, and professional installation services, provided via By Modern:

${data.paymentLink}

Once payment has been received, we will coordinate directly with our framing partner to ensure your artwork is completed and installed to the highest standard.

Kind regards,
The Art Masons Team`,

  // 5) SHIPPING NOTIFICATION
  shippingNotification: (data: { customerName: string; date: string; framerName: string }) => `Hi ${data.customerName},

We are delighted to inform you that your artwork has now been shipped.

Estimated Date of Arrival: ${data.date}
CC: ${data.framerName}

The Process: Your artwork will be delivered directly to our framing partner for preparation ahead of installation.

We look forward to the next stage of bringing your piece into your space.

Warm regards,
The Art Masons Team`,

  // 6) F/UP TO FRAMER
  followUpFramer: (data: FramerDetails & DeliveryDetails) => `Hi ${data.framerName},

We hope you are well.

We are checking in on the progress of the following artwork:
${data.artDescription}

Could you please confirm when the piece will be ready for delivery and installation?

Delivery Details:

Contact Name: ${data.customerName}
Address: ${data.address || ''}
Phone Number: ${data.phone || ''}

We appreciate your update so we can coordinate scheduling with the client and their interior designer.

Best regards,
The Art Masons Team`,

  // 7) DELIVERY & INSTALLATION
  deliveryInstallation: (data: DeliveryDetails) => `Hi ${data.customerName}${data.interiorDesignerName ? ` and ${data.interiorDesignerName}` : ''},

We are delighted to share that your artwork is now ready for installation.

Your delivery and professional hanging have been scheduled as follows:

Date: ${data.date}
Time Slot: ${data.timeSlot}

Kindly ensure someone is available during this time to oversee placement. If you have any specific positioning preferences, please feel free to share them with us upon installation day.

We look forward to seeing your artwork in its new home.

Kind regards,
The Art Masons Team`,

  // 8) FINAL THANK YOU
  finalThankYou: (data: { customerName: string }) => `Dear ${data.customerName},

We have seen the images of your artwork in your home, and it looks absolutely stunning.

On behalf of Art Masons and By Modern, thank you for trusting us with this project. It has been a true pleasure bringing your vision to life.

Each piece we create is designed to be timeless, and we are honoured to have been part of your space. We hope your artwork brings lasting inspiration and beauty for many years to come.

Warmest regards,
The Art Masons & By Modern Team`
};
