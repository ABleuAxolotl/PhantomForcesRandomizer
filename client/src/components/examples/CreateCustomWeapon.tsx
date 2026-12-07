import CreateCustomWeapon from "../CreateCustomWeapon";

export default function CreateCustomWeaponExample() {
  return (
    <div className="p-8 bg-background max-w-md">
      <CreateCustomWeapon
        onAddWeapon={(weapon) => console.log("Added weapon:", weapon)}
      />
    </div>
  );
}
