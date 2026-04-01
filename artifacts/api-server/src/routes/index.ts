import { Router, type IRouter } from "express";
import healthRouter from "./health";
import orgsRouter from "./orgs";
import reportsRouter from "./reports";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/orgs", orgsRouter);
router.use("/reports", reportsRouter);
router.use("/users", usersRouter);

export default router;
