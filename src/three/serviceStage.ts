import type { ServiceId } from "@/lib/content";
import * as THREE from "three";
import type { Kit, Model } from "./kit";
import { halo, platform } from "./parts";
import { serviceModels } from "./models";

/** A service diorama on its own platform, as used by the service cards. */
export const onPlatform = (id: ServiceId) => (kit: Kit): Model => {
  const group = new THREE.Group();
  const m = serviceModels[id](kit);
  m.group.position.y = 0.26;
  const h = halo(3.7);
  h.position.y = -0.03;
  group.add(h, platform(kit, 2.75, 2.15), m.group);
  group.position.y = -0.85;
  return { group, update: m.update };
};
