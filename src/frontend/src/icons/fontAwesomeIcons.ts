// Named imports keep the rest of the ~1.3MB react-icons/fa index
// tree-shakeable; a namespace import retains the whole collection.
import {
  FaApple,
  FaDiscord,
  FaGithub,
  FaLinux,
  FaWindows,
} from "react-icons/fa";

export const fontAwesomeIcons = {
  FaApple,
  FaDiscord,
  FaGithub,
  FaLinux,
  FaWindows,
};

export const isFontAwesomeIcon = (name: string): boolean => {
  return name.startsWith("Fa") && fontAwesomeIcons[name] !== undefined;
};
