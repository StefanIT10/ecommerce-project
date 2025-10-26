import {PulseLoader, SyncLoader} from "react-spinners";

export default function Spinner({fullWidth}) {
  if (fullWidth) {
    return (
      <div className="w-full flex justify-center">
        <SyncLoader color={'#5542F6'} speedMultiplier={2} />
      </div>
    );
  }
  return (
    <SyncLoader color={'#5542F6'} speedMultiplier={2} />
  );
}