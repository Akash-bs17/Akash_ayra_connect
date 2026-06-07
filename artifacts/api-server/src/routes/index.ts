import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import rfqsRouter from "./rfqs";
import quotesRouter from "./quotes";
import manufacturersRouter from "./manufacturers";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/rfqs", rfqsRouter);
router.use("/quotes", quotesRouter);
router.use("/manufacturers", manufacturersRouter);
router.use("/stats", statsRouter);

export default router;
