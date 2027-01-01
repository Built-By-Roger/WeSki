"""Which named things are left off the map as no place for a skier (tools/not_places.py). Run: python3 -m unittest"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from not_places import not_a_place  # noqa: E402


class NotPlaces(unittest.TestCase):
    def left_out(self, why, names, kind="service"):
        for n in names:
            self.assertEqual(not_a_place(n, kind), why, n)

    def test_only_a_number(self):
        self.left_out("only a number", ["1", "#17", "12/14", "1005-1008", "16 | 150", "1064°"])
        self.left_out("only a number", ["35"], "lodge")

    def test_a_number_that_is_a_name(self):
        self.left_out(None, ["1936", "1647"], "food")
        self.left_out(None, ["2"], "parking")
        self.left_out(None, ["2695"], "peak")
        self.left_out(None, ["Chalet 7", "Résidence 1850", "3S", "...", ""])

    def test_transformer_stations(self):
        self.left_out("transformer station", ["Trafostation Arven", "Tschagguns Trafostation 103 Bergen", "Umspannwerk Igls",
                                              "Poste électrique d'Araches", "poste de transformation EDF 05 096 525", "ТП-42",
                                              "КТП-645", "РП-12.1", "Subestación de Pradollano", "Brockton Substation",
                                              "Skistua trafostasjon"])
        self.assertEqual(not_a_place("Arven 3", "service", {"power": "substation"}), "transformer station")

    def test_names_that_only_look_like_one(self):
        self.left_out(None, ["Poste de secours", "Poste de Montagne Militaire", "Caserma difensiva del traforo",
                             "Naturparkhaus naturatrafoi", "Trafoi", "Poste de Chalais"])
        self.left_out(None, ["Chata TRAFO"], "food")

    def test_vets(self):
        self.left_out("vet", ["Tierarztpraxis Zell", "Tierärztin Muster", "Tierklinik", "Clinique vétérinaire", "Clínica Veterinaria",
                              "Ambulatorio veterinario", "Gabinet weterynaryjny", "Animal Hospital", "Mountain Vet Clinic",
                              "Ветеринарная клиника", "動物病院"])
        self.assertEqual(not_a_place("Dr. Muster", "service", {"amenity": "veterinary"}), "vet")

    def test_doctors_and_helpers_stay(self):
        self.left_out(None, ["Arztpraxis", "Centre médical", "Medical Clinic", "First Aid", "Ski Patrol", "Bergrettung",
                             "Veterans Memorial", "Veterans' Hut", "L'Ortet Le Vet", "Tierpark"])


if __name__ == "__main__":
    unittest.main()
