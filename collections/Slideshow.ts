import { safeRevalidatePath } from '../lib/revalidate';
import type { CollectionConfig } from 'payload';

// The home page is statically prerendered, so every write has to invalidate it
// or a new or reordered slide would not appear until the next deploy.
const revalidateHome = () => {
  safeRevalidatePath('/');
};

// Photos in the slideshow beside the home page headline. `orderable: true`
// gives the admin list a drag handle and a hidden `_order` column; the
// slideshow plays the rows in that order, so the top row is the first photo
// visitors see.
export const Slideshow: CollectionConfig = {
  slug: 'slideshow',
  labels: {
    singular: 'Slide',
    plural: 'Slideshow',
  },
  orderable: true,
  admin: {
    useAsTitle: 'description',
    defaultColumns: ['description', 'image', 'updatedAt'],
    description:
      'Photos in the home page slideshow. Drag rows to reorder them; the top row is shown first.',
  },
  access: {
    // Published content is public; only signed-in admins can change it.
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [revalidateHome],
    afterDelete: [revalidateHome],
  },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description:
          'The photo. The slideshow frame is wider than it is tall on most screens, so a portrait photo is cropped: set the focal point on the image (Media → the photo) to keep the people in view.',
      },
    },
    {
      name: 'description',
      type: 'text',
      required: true,
      admin: {
        description:
          'What is in the photo, in one sentence. Screen readers read it out in place of the image, so describe what is visible.',
      },
    },
  ],
};
