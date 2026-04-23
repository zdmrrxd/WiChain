import { Router } from 'express';
import {
  createHotspot,
  deleteHotspot,
  getHotspotById,
  listHotspots,
  updateHotspot
} from '../controllers/hotspot.controller';
import { listPackagesByHotspot } from '../controllers/package.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  createHotspotSchema,
  hotspotParamsSchema,
  listHotspotsQuerySchema,
  updateHotspotSchema
} from '../validations/hotspot.validation';

export const hotspotRouter = Router();

hotspotRouter.get('/', validate({ query: listHotspotsQuerySchema }), listHotspots);
hotspotRouter.get('/:id/packages', validate({ params: hotspotParamsSchema }), listPackagesByHotspot);
hotspotRouter.get('/:id', validate({ params: hotspotParamsSchema }), getHotspotById);
hotspotRouter.post('/', authMiddleware, validate({ body: createHotspotSchema }), createHotspot);
hotspotRouter.patch(
  '/:id',
  authMiddleware,
  validate({ params: hotspotParamsSchema, body: updateHotspotSchema }),
  updateHotspot
);
hotspotRouter.delete('/:id', authMiddleware, validate({ params: hotspotParamsSchema }), deleteHotspot);
