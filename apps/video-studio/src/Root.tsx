import { Composition } from "remotion";
import { TypeAClipper, calculateTypeAMetadata } from "./TypeAClipper";
import { TypeBMotionDonasi, calculateTypeBMetadata } from "./TypeBMotionDonasi";
import { TypeCVectorSirah, calculateTypeCMetadata } from "./TypeCVectorSirah";
import { TypeDSkitsDoc, calculateTypeDMetadata } from "./TypeDSkitsDoc";
import { jobSchema } from "./schema";
import exampleA from "../../../shared/jobs/examples/kajian-clip-example.json";
import exampleB from "../../../shared/jobs/examples/alat-tulis-example.json";
import exampleC from "../../../shared/jobs/examples/sirah-vector-example.json";
import exampleD from "../../../shared/jobs/examples/lansia-skit-example.json";

const base = { durationInFrames: 720, fps: 30, width: 1080, height: 1920 };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="TypeAClipper"
      component={TypeAClipper}
      schema={jobSchema}
      defaultProps={jobSchema.parse(exampleA)}
      calculateMetadata={calculateTypeAMetadata}
      {...base}
    />
    <Composition
      id="TypeBMotionDonasi"
      component={TypeBMotionDonasi}
      schema={jobSchema}
      defaultProps={jobSchema.parse(exampleB)}
      calculateMetadata={calculateTypeBMetadata}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TypeCVectorSirah"
      component={TypeCVectorSirah}
      schema={jobSchema}
      defaultProps={jobSchema.parse(exampleC)}
      calculateMetadata={calculateTypeCMetadata}
      {...base}
    />
    <Composition
      id="TypeDSkitsDoc"
      component={TypeDSkitsDoc}
      schema={jobSchema}
      defaultProps={jobSchema.parse(exampleD)}
      calculateMetadata={calculateTypeDMetadata}
      {...base}
    />
  </>
);
