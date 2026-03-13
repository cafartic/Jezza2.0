import { Router, type IRouter } from "express";
import healthRouter from "./health";
import aflRouter from "./afl";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/afl", aflRouter);

export default router;
