# AI-Assisted 3D House Planning - Frontend

A luxury, modern architectural floor planning application tailored to Pakistani residential plot standards (3, 5, 7, and 10 Marla). Built with **React**, **JavaScript**, and **Tailwind CSS**.

---

## 🚀 Quick Start

To launch the local development server:

```bash
# 1. Start Vite development server
npm run dev

# 2. Build for production
npm run build

# 3. Preview production build
npm run preview
```

---

## 📁 Modular Architecture & Editing Guide

All components are cleanly separated into dedicated files so you can easily modify or extend them in the future:

```
src/
├── constants/
│   └── plotOptions.js              # Plot specifications (3, 5, 7, 10 Marla), room constraints, questions, dimensions
├── components/
│   ├── common/
│   │   ├── Navbar.jsx              # Navigation header with brand logo & links
│   │   ├── Footer.jsx              # Architectural footer with bylaws disclaimer
│   │   ├── CustomSelect.jsx        # Professional luxury dropdown component
│   │   └── ToggleSwitch.jsx        # Animated switch component
│   ├── landing/
│   │   ├── HeroSection.jsx         # "BUILD YOUR DREAM HOUSE WITH US" banner & "Get Started" CTA
│   │   ├── FeaturesGrid.jsx        # Bylaws and ventilation feature cards
│   │   └── PlotPreviewCards.jsx    # Visual overview cards for 3, 5, 7, and 10 Marla plots
│   └── form/
│       ├── FormHeader.jsx          # "Basic Requirements Form" title & progress bar
│       ├── PlotSizeSelector.jsx    # Marla plot selector (3, 5, 7, 10 Marla)
│       ├── GroundFloorRooms.jsx    # Dynamic room buttons strictly adhering to plot constraints
│       ├── VentilationGallery.jsx  # Air ventilation gallery selector (Yes/No)
│       ├── GardenSelector.jsx      # 10 Marla garden selector with conflict alert
│       ├── MarlaSpecificOptions.jsx# Plot-specific fields (porch, kitchen, servant quarter, etc.)
│       └── RequirementsReviewModal.jsx # Summary modal before 3D generation
├── pages/
│   ├── LandingPage.jsx             # Complete landing page
│   └── RequirementsFormPage.jsx    # Complete Basic Requirements Form page
├── App.jsx                         # Main page router & application state
├── main.jsx                        # React root entrypoint
└── index.css                       # Styling, luxury typography & architectural grid
```

---

## 🎯 Key Architectural Rules Implemented

1. **3 Marla (20' × 33.75')**:
   - Rooms strictly capped at **1 or 2 rooms** on the ground floor (3 rooms is impossible).
   - Tailored fields: Compact car/bike porch, Open American kitchen layout, Independent rental staircase.

2. **5 Marla (25' × 45') & 7 Marla (30' × 52.5')**:
   - Ground floor rooms support **1, 2, or 3 rooms**.
   - 5 Marla tailored fields: Sedan car porch, Under-stair powder room, Rear OTS light shaft.
   - 7 Marla tailored fields: Large SUV porch, Front green planter strip, Wooden sliding drawing/dining partition.

3. **10 Marla (35' × 65')**:
   - Ground floor rooms support **up to 4 rooms**.
   - Includes **Garden Selector**: If the user selects "Yes, I Want a Garden", a dynamic alert is displayed:
     > *"Please select less than 4 rooms on ground floor."*
   - Includes a one-click button to automatically adjust to 3 rooms for garden compliance.
   - Tailored fields: 2-Car covered garage, Rooftop servant quarter, Show kitchen + Dirty kitchen.

4. **Ventilation Gallery**:
   - Integrated option for perimeter air ventilation gallery (open passage) ensuring cross-ventilation and DHA/LDA municipal bylaw conformity.
