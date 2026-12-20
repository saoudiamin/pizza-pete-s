import pepperoniImage from "../assets/images/pizza/pepperoni.png";
import quatreFromagesImage from "../assets/images/pizza/quatre-fromages.png";
import burrataTruffeImage from "../assets/images/pizza/burrata-truffe.png";

export const signaturePizzas = [
  {
    id: 1,
    nameKey: "homePepperoniName",
    descriptionKey: "homePepperoniDescription",
    image: pepperoniImage,
  },
  {
    id: 2,
    nameKey: "homeFourCheesesName",
    descriptionKey: "homeFourCheesesDescription",
    image: quatreFromagesImage,
  },
  {
    id: 3,
    nameKey: "homeTruffleBurrataName",
    descriptionKey: "homeTruffleBurrataDescription",
    image: burrataTruffeImage,
  },
];

export const steps = [
  {
    number: "01",
    titleKey: "homeStepChooseTitle",
    descriptionKey: "homeStepChooseDescription",
  },
  {
    number: "02",
    titleKey: "homeStepCustomizeTitle",
    descriptionKey: "homeStepCustomizeDescription",
  },
  {
    number: "03",
    titleKey: "homeStepTrackTitle",
    descriptionKey: "homeStepTrackDescription",
  },
];
