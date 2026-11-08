import { IDCardLanyard } from "@/components/ui/id-card-lanyard";

export default function DemoOne() {
  return (
    <IDCardLanyard
      name="Solutions Architect"
      role="Enterprise AI Engineering"
      brand="MICROSIS.AI"
      brandTagline="Enterprise AI Lab"
      pillars={["Ship", "Trust", "Explain"]}
      location="Austin, TX"
      idNumber="MS-088642"
      validThru="12/2029"
      site="microsis.ai/contact"
      githubUrl="https://github.com/MicroSIS-LLC/microsis-ai"
      linkedinUrl="https://linkedin.com/company/microsis-ai"
      instagramUrl="https://instagram.com/microsis.ai"
    />
  );
}
