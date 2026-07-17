import AdBanner from "../../components/admin/banner/AdBanner";
import Banner from "../../components/admin/banner/Banner";
import PhotographersSection from "../../components/user/booking/PhotographersSection";
import EventGrid from "../../components/user/events/eventGrid";
import WorkshopList from "../../components/user/workshop/WorkshopList";

const BookNow = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 py-2 flex flex-col gap-10">
        <Banner />
        <PhotographersSection />
        <EventGrid /> 
        <WorkshopList />
      </div>
    </div>
  );
};

export default BookNow;