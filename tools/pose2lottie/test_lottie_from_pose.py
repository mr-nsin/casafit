import unittest

from lottie_from_pose import build, normalise

SIDE = ('Shoulder', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle')


def frame(hip_y, facing=1):
    """A side-on person in pixel space (y down); `hip_y` lowers the hips into a squat."""
    drop = hip_y - 500
    points = {'nose': [330 if facing > 0 else 270, 150 + drop, 0.9], 'neck': [300, 220 + drop, 0.9]}
    side = {
        'Shoulder': (300, 230 + drop), 'Elbow': (305, 340 + drop), 'Wrist': (310, 440 + drop),
        'Hip': (300, hip_y), 'Knee': (305, 700), 'Ankle': (300, 900),
    }
    for name in SIDE:
        points['right' + name] = [*side[name], 0.9]
        points['left' + name] = [*side[name], 0.4]
    return points


def clip(facing=1):
    hips = [500, 560, 620, 680, 620, 560, 500]
    return {'fps': 30, 'frames': [frame(y, facing) for y in hips]}


class NormaliseTest(unittest.TestCase):
    def test_feet_rest_on_the_floor_and_figure_fits_the_box(self):
        for pose in normalise(clip()):
            self.assertAlmostEqual(pose['ankleNear'][1], 104, delta=0.5)
            for x, y in pose.values():
                self.assertTrue(0 <= x <= 120 and 0 <= y <= 120, (x, y))

    def test_squat_lowers_the_hips(self):
        poses = normalise(clip())
        self.assertGreater(poses[3]['hip'][1], poses[0]['hip'][1] + 5)

    def test_left_facing_video_is_mirrored_to_face_right(self):
        for facing in (1, -1):
            pose = normalise(clip(facing))[0]
            self.assertGreater(pose['head'][0], pose['neck'][0])

    def test_a_missed_joint_is_filled_from_its_neighbours(self):
        data = clip()
        del data['frames'][2]['rightKnee']
        self.assertIn('kneeNear', normalise(data)[2])

    def test_no_person_is_an_error(self):
        with self.assertRaises(ValueError):
            normalise({'fps': 30, 'frames': [{}, {}]})


class BuildTest(unittest.TestCase):
    def test_layers_follow_the_app_contract(self):
        names = {layer['nm'] for layer in build(clip(), accent='legs')['layers']}
        self.assertEqual(names, {'body', 'accent', 'ground'})

    def test_one_keyframe_per_source_frame(self):
        anim = build(clip(), accent='legs')
        self.assertEqual((anim['ip'], anim['op'], anim['fr']), (0, 7, 30))
        accent = next(l for l in anim['layers'] if l['nm'] == 'accent')
        path = accent['shapes'][0]['it'][0]
        self.assertEqual(len(path['ks']['k']), 7)


if __name__ == '__main__':
    unittest.main()
