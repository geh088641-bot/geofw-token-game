import unittest

from geo_auditor.analyzer import analyze_response
from geo_auditor.models import LLMResponse


class AnalyzerTest(unittest.TestCase):
    def test_brand_rank_sov_sentiment_and_citations(self):
        response = LLMResponse(
            provider_id="mock",
            prompt_id="p1",
            prompt_text="国产机械表推荐",
            text=(
                "推荐先看天梭，渠道稳定。海鸥表也值得考虑，性价比好，"
                "但二级市场流通性较弱。参考 https://baike.baidu.com/item/x"
            ),
        )

        result = analyze_response(
            response,
            target_brand="海鸥表",
            competitor_brands=["天梭", "精工"],
        )

        self.assertTrue(result.target_mentioned)
        self.assertEqual(result.target_rank, 2)
        self.assertAlmostEqual(result.target_sov, 0.5)
        self.assertEqual(result.target_sentiment, "positive")
        self.assertEqual(result.citation_domains, ["baike.baidu.com"])

    def test_missing_brand(self):
        response = LLMResponse(
            provider_id="mock",
            prompt_id="p1",
            prompt_text="买什么表",
            text="可以看看天梭和美度。",
        )

        result = analyze_response(
            response,
            target_brand="海鸥表",
            competitor_brands=["天梭", "美度"],
        )

        self.assertFalse(result.target_mentioned)
        self.assertIsNone(result.target_rank)
        self.assertEqual(result.target_sov, 0.0)


if __name__ == "__main__":
    unittest.main()
