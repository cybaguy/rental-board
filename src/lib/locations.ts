export type Country = {
    name: string;
    code: string;
    phoneCode: string;
    states: { name: string; cities: string[] }[];
  };
  
  export const LOCATIONS: Country[] = [
    {
      name: "Nigeria",
      code: "NG",
      phoneCode: "+234",
      states: [
        { name: "Lagos", cities: ["Lekki", "Ikeja", "Yaba", "Victoria Island", "Surulere", "Ikoyi"] },
        { name: "Abuja (FCT)", cities: ["Wuse", "Garki", "Maitama", "Asokoro", "Gwarinpa"] },
        { name: "Rivers", cities: ["Port Harcourt", "Bonny", "Eleme"] },
        { name: "Oyo", cities: ["Ibadan North", "Ibadan South", "Ogbomoso"] },
        { name: "Kano", cities: ["Kano Municipal", "Fagge", "Dala"] },
        { name: "Enugu", cities: ["Enugu North", "Nsukka", "Udi"] },
        { name: "Kaduna", cities: ["Kaduna North", "Zaria", "Kafanchan"] },
        { name: "Delta", cities: ["Asaba", "Warri", "Sapele"] },
        { name: "Anambra", cities: ["Awka", "Onitsha", "Nnewi"] },
        { name: "Edo", cities: ["Benin City", "Auchi", "Ekpoma"] },
      ],
    },
    {
      name: "United Kingdom",
      code: "GB",
      phoneCode: "+44",
      states: [
        { name: "England", cities: ["London", "Manchester", "Birmingham", "Liverpool", "Leeds"] },
        { name: "Scotland", cities: ["Edinburgh", "Glasgow", "Aberdeen", "Dundee"] },
        { name: "Wales", cities: ["Cardiff", "Swansea", "Newport"] },
        { name: "Northern Ireland", cities: ["Belfast", "Derry", "Lisburn"] },
      ],
    },
    {
      name: "United States",
      code: "US",
      phoneCode: "+1",
      states: [
        { name: "California", cities: ["Los Angeles", "San Francisco", "San Diego", "Sacramento"] },
        { name: "New York", cities: ["New York City", "Buffalo", "Albany", "Rochester"] },
        { name: "Texas", cities: ["Houston", "Austin", "Dallas", "San Antonio"] },
        { name: "Florida", cities: ["Miami", "Orlando", "Tampa", "Jacksonville"] },
        { name: "Illinois", cities: ["Chicago", "Aurora", "Naperville"] },
      ],
    },
    {
      name: "Canada",
      code: "CA",
      phoneCode: "+1",
      states: [
        { name: "Ontario", cities: ["Toronto", "Ottawa", "Mississauga", "Hamilton"] },
        { name: "Quebec", cities: ["Montreal", "Quebec City", "Laval"] },
        { name: "British Columbia", cities: ["Vancouver", "Victoria", "Surrey"] },
        { name: "Alberta", cities: ["Calgary", "Edmonton", "Red Deer"] },
      ],
    },
    {
      name: "Germany",
      code: "DE",
      phoneCode: "+49",
      states: [
        { name: "Bavaria", cities: ["Munich", "Nuremberg", "Augsburg"] },
        { name: "Berlin", cities: ["Berlin"] },
        { name: "Hamburg", cities: ["Hamburg"] },
        { name: "Hesse", cities: ["Frankfurt", "Wiesbaden", "Kassel"] },
      ],
    },
    {
      name: "Netherlands",
      code: "NL",
      phoneCode: "+31",
      states: [
        { name: "North Holland", cities: ["Amsterdam", "Haarlem", "Alkmaar"] },
        { name: "South Holland", cities: ["Rotterdam", "The Hague", "Leiden"] },
        { name: "Utrecht", cities: ["Utrecht", "Amersfoort"] },
      ],
    },
    {
      name: "Ghana",
      code: "GH",
      phoneCode: "+233",
      states: [
        { name: "Greater Accra", cities: ["Accra", "Tema", "Madina"] },
        { name: "Ashanti", cities: ["Kumasi", "Obuasi", "Ejisu"] },
        { name: "Western", cities: ["Sekondi-Takoradi", "Tarkwa"] },
      ],
    },
    {
      name: "Kenya",
      code: "KE",
      phoneCode: "+254",
      states: [
        { name: "Nairobi", cities: ["Westlands", "Karen", "Kilimani", "CBD"] },
        { name: "Mombasa", cities: ["Mombasa Island", "Nyali", "Bamburi"] },
        { name: "Kisumu", cities: ["Kisumu Central", "Milimani"] },
      ],
    },
  ];