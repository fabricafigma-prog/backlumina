import { Controller, Get } from "@nestjs/common";
import { TREE } from "./tree.data";

@Controller("tree")
export class TreeController {
  @Get()
  getTree() {
    return TREE;
  }
}